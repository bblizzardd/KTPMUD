import { z } from 'zod';
import { reminderTimeOf, slotTimeError } from '../../shared/doseTimes.js';
import {
  ApiError, parse, dateSchema, idSchema, localDate, shiftDate, newId,
  TIME_SLOTS, DOSE_STATUSES, PRESCRIPTION_STATUSES, DOSE_WINDOW_MINUTES,
} from './common.js';
import { getCatalogDrug, searchCatalogDrugs } from './catalog.js';

const SYSTEM_ID = '00000000-0000-4000-8000-000000000000';
const FINISHED = new Set(['TAKEN', 'TAKEN_BY_DELEGATE', 'LATE_CONFIRMED', 'MISSED']);
const MAX_GENERATED_DOSES = 50_000;
const WINDOW_MS = DOSE_WINDOW_MINUTES * 60_000;
const UNCONFIRMED_REMINDER_MS = 30 * 60_000;
const timeSchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Giờ uống phải có dạng HH:mm');
const unitsPerDoseSchema = z.number().finite().refine(
  value => value >= 0.5 && value % 0.5 === 0,
  'Nhập số lượng từ 0,5 trở lên theo bước 0,5.',
);
const draftQuantitiesSchema = z.object({ items: z.array(z.object({ unitsPerDose: unitsPerDoseSchema })) });
const itemSchema = z.object({
  drugId: idSchema.nullable().optional(),
  drugNameRaw: z.string().trim().min(1).max(200),
  unitsPerDose: unitsPerDoseSchema,
  unit: z.string().trim().min(1).max(50).optional(),
  slots: z.array(z.enum(TIME_SLOTS)).min(1).max(4)
    .refine((slots) => new Set(slots).size === slots.length, 'Không được lặp buổi uống'),
  instruction: z.string().trim().max(200).optional(),
  times: z.object(Object.fromEntries(TIME_SLOTS.map(slot => [slot, timeSchema.optional()]))).strict().optional(),
}).strict().superRefine((item, context) => {
  if (!item.times) return; // Older clients use patient reminder times.
  for (const slot of item.slots) {
    if (!item.times[slot]) context.addIssue({ code: 'custom', path: ['times', slot], message: 'Chọn giờ uống cho buổi này' });
  }
  for (const slot of Object.keys(item.times)) {
    if (!item.slots.includes(slot)) context.addIssue({ code: 'custom', path: ['times', slot], message: 'Giờ uống phải thuộc buổi đã chọn' });
  }
  if (new Set(Object.values(item.times)).size !== Object.values(item.times).length) {
    context.addIssue({ code: 'custom', path: ['times'], message: 'Các lần uống của cùng một thuốc phải khác giờ' });
  }
});
const prescriptionSchema = z.object({
  issuedDate: dateSchema,
  startDate: dateSchema,
  nextVisitDate: dateSchema,
  sourceNote: z.string().trim().max(200).optional(),
  items: z.array(itemSchema).min(1).max(100),
}).strict().superRefine((value, context) => {
  if (value.startDate < value.issuedDate) {
    context.addIssue({ code: 'custom', path: ['startDate'], message: 'Ngày bắt đầu phải từ ngày kê đơn trở đi' });
  }
  if (value.nextVisitDate < value.startDate) {
    context.addIssue({ code: 'custom', path: ['nextVisitDate'], message: 'Ngày tái khám phải từ ngày bắt đầu trở đi' });
  }
});
const confirmationSchema = z.object({
  takenAt: z.string().datetime({ offset: true }).optional(),
  correctsConfirmationId: idSchema.nullable().optional(),
}).strict();

function getPrescription(ctx, req, id) {
  const prescriptionId = parse(idSchema, id);
  const prescription = ctx.db.get('prescriptions', prescriptionId);
  if (!prescription) throw new ApiError(404, 'PRESCRIPTION_NOT_FOUND', 'Không tìm thấy đơn thuốc');
  ctx.patientAccess(req, prescription.patientId);
  if (prescription.deletedAt) throw new ApiError(404, 'PRESCRIPTION_NOT_FOUND', 'Đơn thuốc đã bị xóa');
  req.auditContext = { patientId: prescription.patientId, targetType: 'Prescription', targetId: prescription.id };
  return prescription;
}

function serializePrescription(prescription) {
  return {
    id: prescription.id,
    patientId: prescription.patientId,
    issuedDate: prescription.issuedDate,
    startDate: prescription.startDate,
    nextVisitDate: prescription.nextVisitDate,
    sourceNote: prescription.sourceNote,
    items: prescription.items,
    status: prescription.status,
    confirmedAt: prescription.confirmedAt ?? null,
    warnings: prescription.warnings ?? [],
    supersededBy: prescription.supersededBy ?? null,
    createdAt: prescription.createdAt ?? null,
    updatedAt: prescription.updatedAt ?? prescription.createdAt ?? null,
  };
}

function medicationWarnings(ctx, items) {
  const seen = new Map();
  const duplicate = new Set();
  for (const item of items) {
    if (!item.drugId) continue;
    const drug = getCatalogDrug(ctx, item.drugId);
    if (!drug) throw new ApiError(422, 'DRUG_NOT_FOUND', 'Thuốc được chọn không có trong danh mục');
    // Only catalogue-backed ingredients can be checked. Raw names remain unchanged.
    for (const ingredient of drug.activeIngredients ?? []) {
      const name = ingredient.name?.trim();
      if (!name) continue;
      const key = name.toLocaleLowerCase('vi');
      if (seen.has(key)) duplicate.add(seen.get(key));
      else seen.set(key, name);
    }
  }
  return [...duplicate].sort().map((name) => `Trùng hoạt chất: ${name}`);
}

function withItemIds(input) {
  return { ...input, items: input.items.map((item) => ({ ...item, id: newId() })) };
}

function audit(ctx, req, patientId, actionType, targetType, targetId, detail) {
  ctx.audit({ patientId, userId: req.actor.id, actionType, targetType, targetId, ...(detail ? { detail } : {}) });
}

function systemAudit(ctx, patientId, actionType, targetType, targetId, detail) {
  ctx.audit({
    patientId, userId: SYSTEM_ID,
    actionType, targetType, targetId, ...(detail ? { detail } : {}),
  });
}

const SLOT_LABELS = { MORNING: 'sáng', NOON: 'trưa', AFTERNOON: 'chiều', EVENING: 'tối' };
const vnTime = (iso) => {
  const [date, time] = new Date(Date.parse(iso) + 7 * 3_600_000).toISOString().split('T');
  return `${time.slice(0, 5)} ngày ${date.slice(8, 10)}/${date.slice(5, 7)}`;
};

function emitAlert(ctx, alert) {
  ctx.events?.emit?.('alert', alert);
}

const openDoses = (ctx) => [...ctx.db.list('doses', { status: 'SCHEDULED' }), ...ctx.db.list('doses', { status: 'PENDING' })];

/** Apply the fixed window to outstanding schedules; retain recorded history. */
export function applyMedicationTimingPolicy(ctx) {
  ctx.db.transaction(() => {
    for (const patient of ctx.db.list('patients')) {
      if (patient.missedThresholdMinutes === DOSE_WINDOW_MINUTES) continue;
      ctx.db.update('patients', patient.id, { missedThresholdMinutes: DOSE_WINDOW_MINUTES });
      systemAudit(ctx, patient.id, 'MEDICATION_TIMING_POLICY_UPDATED', 'Patient', patient.id, 'Đúng giờ ±60 phút; bỏ lỡ sau giờ hẹn 60 phút.');
    }
    for (const dose of openDoses(ctx)) {
      if (dose.lastConfirmationId) continue;
      const deadlineAt = new Date(Date.parse(dose.scheduledAt) + WINDOW_MS).toISOString();
      if (dose.deadlineAt === deadlineAt) continue;
      ctx.db.update('doses', dose.id, { deadlineAt });
      systemAudit(ctx, dose.patientId, 'DOSE_WINDOW_UPDATED', 'Dose', dose.id, { previousDeadlineAt: dose.deadlineAt, deadlineAt });
    }
  });
}

function createAlert(ctx, data, now) {
  if (ctx.db.list('alerts', { dedupKey: data.dedupKey }).length) return null;
  const alert = ctx.db.insert('alerts', {
    id: newId(), ...data, relatedDoseId: data.relatedDoseId ?? null,
    read: false, createdAt: now.toISOString(),
  });
  systemAudit(ctx, data.patientId, 'ALERT_CREATED', 'Alert', alert.id);
  return alert;
}

/** Advance time-based state and notify caregivers about unconfirmed doses. */
export function tickMedication(ctx) {
  const aliases = new Map();
  const patientAlias = (id) => {
    if (!aliases.has(id)) aliases.set(id, ctx.db.get('patients', id)?.alias || 'Bệnh nhân');
    return aliases.get(id);
  };
  const now = ctx.now();
  const nowMs = now.getTime();
  const today = localDate(now);
  const pendingAlerts = [];
  ctx.db.transaction(() => {
    for (const prescription of ctx.db.list('prescriptions', { status: 'ACTIVE' })) {
      if (prescription.nextVisitDate < today) {
        ctx.db.update('prescriptions', prescription.id, { status: 'EXPIRED', updatedAt: now.toISOString() });
        systemAudit(ctx, prescription.patientId, 'PRESCRIPTION_EXPIRED', 'Prescription', prescription.id);
      }
    }
    for (const dose of openDoses(ctx)) {
      if (dose.lastConfirmationId) continue;
      const scheduledMs = Date.parse(dose.scheduledAt);
      if (nowMs < scheduledMs) continue;
      if (dose.status === 'SCHEDULED') {
        ctx.db.update('doses', dose.id, { status: 'PENDING' });
        systemAudit(ctx, dose.patientId, 'DOSE_PENDING', 'Dose', dose.id);
      }
      if (nowMs > Date.parse(dose.deadlineAt)) {
        ctx.db.update('doses', dose.id, { status: 'MISSED', missedAt: now.toISOString() });
        systemAudit(ctx, dose.patientId, 'DOSE_MISSED', 'Dose', dose.id);
        const alert = createAlert(ctx, {
          patientId: dose.patientId, type: 'DOSE_MISSED', relatedDoseId: dose.id,
          dedupKey: `dose-missed:${dose.id}`,
          message: `${patientAlias(dose.patientId)}: chưa có xác nhận cữ ${SLOT_LABELS[dose.slot] || ''} ${vnTime(dose.scheduledAt)} (${dose.drugDisplayName})`.replace(/\s+/g, ' '),
        }, now);
        if (alert) pendingAlerts.push(alert);
      } else if (!dose.unconfirmedReminderAt && nowMs >= scheduledMs + UNCONFIRMED_REMINDER_MS) {
        const alert = createAlert(ctx, {
          patientId: dose.patientId, type: 'DOSE_UNCONFIRMED', relatedDoseId: dose.id,
          dedupKey: `dose-unconfirmed:${dose.id}`, scheduledAt: dose.scheduledAt,
          message: `Cữ ${SLOT_LABELS[dose.slot]} ${vnTime(dose.scheduledAt)} của ${patientAlias(dose.patientId)} (${dose.drugDisplayName}) vẫn chưa có xác nhận sau 30 phút.`,
        }, now);
        ctx.db.update('doses', dose.id, { unconfirmedReminderAt: now.toISOString() });
        if (alert) pendingAlerts.push(alert);
      }
    }
  });
  pendingAlerts.forEach((alert) => emitAlert(ctx, alert));
}

/** Confirmation plus a display label of who confirmed (device owner alias). */
export function serializeConfirmation(ctx, confirmation) {
  if (!confirmation) return null;
  const device = ctx.db.get('devices', confirmation.actorId);
  const account = ctx.db.get('patientAccounts', confirmation.actorId);
  const caregiver = ctx.db.get('caregivers', confirmation.actorId);
  const fallback = confirmation.actorRole === 'PATIENT' ? ctx.db.get('patients', confirmation.patientId)?.alias : 'Người nhà';
  return { ...confirmation, actorLabel: caregiver?.displayName || device?.ownerAlias || account?.displayName || fallback || '' };
}

export function serializeDose(ctx, dose) {
  const confirmation = dose.lastConfirmationId
    ? serializeConfirmation(ctx, ctx.db.get('confirmations', dose.lastConfirmationId))
    : null;
  return {
    id: dose.id,
    patientId: dose.patientId,
    prescriptionId: dose.prescriptionId,
    prescriptionItemId: dose.prescriptionItemId,
    drugDisplayName: dose.drugDisplayName,
    unitsPerDose: dose.unitsPerDose,
    unit: dose.unit,
    instruction: dose.instruction,
    slot: dose.slot,
    date: dose.date,
    scheduledAt: dose.scheduledAt,
    deadlineAt: dose.deadlineAt,
    status: dose.status,
    lastConfirmation: confirmation ?? null,
  };
}

/** Only assessed outcomes enter the denominator; pending/future/cancelled doses do not. */
export function adherence(ctx, patientId, days, includeLate = false) {
  const toDate = localDate(ctx.now());
  const fromDate = shiftDate(toDate, 1 - days);
  const doses = ctx.db.list('doses', { patientId }).filter((dose) => (
    dose.date >= fromDate && dose.date <= toDate
  ));
  return { fromDate, toDate, ...adherenceSummary(doses, includeLate) };
}

export function adherenceSummary(periodDoses, includeLate) {
  const doses = periodDoses.filter((dose) => FINISHED.has(dose.status));
  const count = (status) => doses.filter((dose) => dose.status === status).length;
  const taken = count('TAKEN');
  const takenByDelegate = count('TAKEN_BY_DELEGATE');
  const lateConfirmed = count('LATE_CONFIRMED');
  return {
    totalDoses: doses.length, taken, takenByDelegate,
    lateConfirmed, missed: count('MISSED'),
    adherenceRate: doses.length ? (taken + takenByDelegate + (includeLate ? lateConfirmed : 0)) / doses.length : 0,
  };
}

export function ensurePrescriptionVisit(ctx, prescription, userId) {
  const { patientId, nextVisitDate: visitDate } = prescription;
  const existing = ctx.db.list('appointments', { patientId, visitDate, status: 'UPCOMING' })[0];
  if (existing) {
    if (!existing.prescriptionId) ctx.db.update('appointments', existing.id, { prescriptionId: prescription.id });
    return;
  }
  const visit = ctx.db.insert('appointments', { id: newId(), patientId, visitDate, prescriptionId: prescription.id,
    remindDaysBefore: 2, note: 'Tái khám theo đơn thuốc', status: 'UPCOMING', createdAt: ctx.now().toISOString() });
  ctx.audit({ patientId, userId, actionType: 'APPOINTMENT_CREATED', targetType: 'Appointment', targetId: visit.id });
}

// Profiles and prescriptions saved before the slot limits may supply inherited times.
// Validate the effective schedule before generating any doses, including renewals.
function prescriptionTimes(items, patient) {
  return items.map((item, index) => {
    const times = {};
    for (const slot of item.slots) {
      const time = item.times?.[slot] ?? reminderTimeOf(patient, slot);
      const issue = slotTimeError(slot, time);
      if (issue) throw new ApiError(400, 'VALIDATION_ERROR', `${item.drugNameRaw}: ${issue}`, [{ field: `items.${index}.times.${slot}`, issue }]);
      times[slot] = time;
    }
    return times;
  });
}

export function generateDoses(ctx, prescription, patient, now, notBefore) {
  const firstDateMs = Date.parse(`${prescription.startDate}T00:00:00Z`);
  const lastDateMs = Date.parse(`${prescription.nextVisitDate}T00:00:00Z`);
  const days = Math.round((lastDateMs - firstDateMs) / 86_400_000) + 1;
  const perDay = prescription.items.reduce((total, item) => total + item.slots.length, 0);
  if (days * perDay > MAX_GENERATED_DOSES) {
    throw new ApiError(422, 'PRESCRIPTION_TOO_LARGE', 'Đơn thuốc vượt giới hạn 50.000 cữ; hãy rút ngắn khoảng ngày');
  }
  const times = prescriptionTimes(prescription.items, patient);
  const threshold = DOSE_WINDOW_MINUTES;
  const existing = new Set(ctx.db.list('doses', { prescriptionId: prescription.id })
    .map((dose) => `${dose.prescriptionItemId}:${dose.date}:${dose.slot}`));
  let count = 0;
  for (let offset = 0; offset < days; offset += 1) {
    const date = shiftDate(prescription.startDate, offset);
    for (const [index, item] of prescription.items.entries()) {
      for (const slot of item.slots) {
        const key = `${item.id}:${date}:${slot}`;
        if (existing.has(key)) continue;
        const scheduledAt = new Date(`${date}T${times[index][slot]}:00+07:00`);
        if (notBefore && scheduledAt < notBefore) continue;
        ctx.db.insert('doses', {
          id: newId(), patientId: patient.id, prescriptionId: prescription.id,
          prescriptionItemId: item.id, drugDisplayName: item.drugNameRaw,
          unitsPerDose: item.unitsPerDose, unit: item.unit ?? 'viên', instruction: item.instruction ?? '',
          date, slot, scheduledAt: scheduledAt.toISOString(),
          deadlineAt: new Date(scheduledAt.getTime() + threshold * 60_000).toISOString(),
          status: 'SCHEDULED', lastConfirmationId: null, createdAt: now.toISOString(),
        });
        existing.add(key);
        count += 1;
      }
    }
  }
  return count;
}

function normalizeSearch(value) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase();
}

export function registerMedicationRoutes(router, ctx) {
  router.get('/drugs', ctx.caregiver, (req, res) => {
    const query = parse(z.object({
      q: z.string().trim().min(2).max(200),
      limit: z.coerce.number().int().min(1).max(20).default(10),
    }).strict(), req.query);
    res.json(searchCatalogDrugs(ctx, query.q, query.limit));
  });

  router.get('/drugs/:drugId', ctx.caregiver, (req, res) => {
    const drug = getCatalogDrug(ctx, parse(idSchema, req.params.drugId));
    if (!drug) throw new ApiError(404, 'DRUG_NOT_FOUND', 'Không tìm thấy thuốc trong danh mục');
    res.json(drug);
  });

  router.get('/patients/:patientId/prescriptions', ctx.caregiver, (req, res) => {
    const patientId = parse(idSchema, req.params.patientId);
    ctx.patientAccess(req, patientId);
    const query = parse(z.object({ status: z.enum(PRESCRIPTION_STATUSES).optional() }).strict(), req.query);
    tickMedication(ctx);
    const prescriptions = ctx.db.list('prescriptions', { patientId })
      .filter((item) => !item.deletedAt && (!query.status || item.status === query.status))
      .sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''));
    res.json(prescriptions.map(serializePrescription));
  });

  router.post('/patients/:patientId/prescriptions', ctx.caregiver, (req, res) => {
    const patientId = parse(idSchema, req.params.patientId);
    const patient = ctx.patientAccess(req, patientId);
    const input = parse(prescriptionSchema, req.body);
    prescriptionTimes(input.items, patient);
    const warnings = medicationWarnings(ctx, input.items);
    const prescription = ctx.db.transaction(() => {
      const created = ctx.db.insert('prescriptions', {
        ...withItemIds(input), id: newId(), patientId, status: 'DRAFT',
        confirmedAt: null, warnings, createdAt: ctx.now().toISOString(),
      });
      audit(ctx, req, patientId, 'PRESCRIPTION_CREATED', 'Prescription', created.id);
      return created;
    });
    res.status(201).json(serializePrescription(prescription));
  });

  router.get('/prescriptions/:prescriptionId', ctx.caregiver, (req, res) => {
    getPrescription(ctx, req, req.params.prescriptionId);
    tickMedication(ctx);
    res.json(serializePrescription(getPrescription(ctx, req, req.params.prescriptionId)));
  });

  router.delete('/prescriptions/:prescriptionId', ctx.caregiver, (req, res) => {
    const prescription = getPrescription(ctx, req, req.params.prescriptionId);
    const deletedAt = ctx.now().toISOString();
    ctx.db.transaction(() => {
      ctx.db.update('prescriptions', prescription.id, {
        status: 'CANCELLED', deletedAt, deletedBy: req.actor.id,
        statusBeforeDeletion: prescription.status, updatedAt: deletedAt,
      });
      for (const dose of ctx.db.list('doses', { prescriptionId: prescription.id })) {
        if (['SCHEDULED', 'PENDING'].includes(dose.status)) {
          ctx.db.update('doses', dose.id, { status: 'CANCELLED', cancellationReason: 'PRESCRIPTION_DELETED' });
          audit(ctx, req, prescription.patientId, 'DOSE_CANCELLED', 'Dose', dose.id);
        }
      }
      audit(ctx, req, prescription.patientId, 'PRESCRIPTION_DELETED', 'Prescription', prescription.id);
    });
    res.status(204).end();
  });

  router.put('/prescriptions/:prescriptionId', ctx.caregiver, (req, res) => {
    const prescription = getPrescription(ctx, req, req.params.prescriptionId);
    if (prescription.status !== 'DRAFT') throw new ApiError(409, 'PRESCRIPTION_NOT_DRAFT', 'Chỉ được sửa đơn thuốc nháp');
    const input = parse(prescriptionSchema, req.body);
    prescriptionTimes(input.items, ctx.db.get('patients', prescription.patientId));
    const warnings = medicationWarnings(ctx, input.items);
    const updated = ctx.db.transaction(() => {
      const record = ctx.db.update('prescriptions', prescription.id, {
        ...withItemIds(input), warnings, updatedAt: ctx.now().toISOString(),
      });
      audit(ctx, req, prescription.patientId, 'PRESCRIPTION_UPDATED', 'Prescription', prescription.id);
      return record;
    });
    res.json(serializePrescription(updated));
  });

  router.post('/prescriptions/:prescriptionId/cancel', ctx.caregiver, (req, res) => {
    const prescription = getPrescription(ctx, req, req.params.prescriptionId);
    parse(z.object({}).strict(), req.body ?? {});
    if (prescription.status !== 'DRAFT') throw new ApiError(409, 'PRESCRIPTION_NOT_DRAFT', 'Chỉ được hủy đơn thuốc nháp');
    const cancelled = ctx.db.transaction(() => {
      const record = ctx.db.update('prescriptions', prescription.id, { status: 'CANCELLED', updatedAt: ctx.now().toISOString() });
      audit(ctx, req, prescription.patientId, 'PRESCRIPTION_CANCELLED', 'Prescription', prescription.id);
      return record;
    });
    res.json(serializePrescription(cancelled));
  });

  router.post('/prescriptions/:prescriptionId/confirm', ctx.caregiver, (req, res) => {
    const prescription = getPrescription(ctx, req, req.params.prescriptionId);
    const { scheduleVisit } = parse(z.object({ scheduleVisit: z.boolean().default(false) }).strict(), req.body ?? {});
    if (prescription.status !== 'DRAFT') throw new ApiError(409, 'PRESCRIPTION_NOT_DRAFT', 'Chỉ được xác nhận đơn thuốc nháp');
    // A draft saved before half-unit increments may still need an explicit dose edit.
    parse(draftQuantitiesSchema, prescription);
    const now = ctx.now();
    if (prescription.nextVisitDate < localDate(now)) {
      throw new ApiError(422, 'PRESCRIPTION_ALREADY_EXPIRED', 'Ngày tái khám đã qua; không thể kích hoạt đơn thuốc');
    }
    const patient = ctx.patientAccess(req, prescription.patientId);
    const alerts = [];
    const confirmed = ctx.db.transaction(() => {
      for (const previous of ctx.db.list('prescriptions', { patientId: prescription.patientId, status: 'ACTIVE' })) {
        ctx.db.update('prescriptions', previous.id, { status: 'SUPERSEDED', supersededBy: prescription.id, updatedAt: now.toISOString() });
        audit(ctx, req, patient.id, 'PRESCRIPTION_SUPERSEDED', 'Prescription', previous.id);
        for (const dose of ctx.db.list('doses', { prescriptionId: previous.id, status: 'SCHEDULED' })) {
          if (Date.parse(dose.scheduledAt) > now.getTime()) {
            ctx.db.update('doses', dose.id, { status: 'CANCELLED' });
            audit(ctx, req, patient.id, 'DOSE_CANCELLED', 'Dose', dose.id);
          }
        }
      }
      const warnings = medicationWarnings(ctx, prescription.items);
      const record = ctx.db.update('prescriptions', prescription.id, {
        status: 'ACTIVE', confirmedAt: now.toISOString(), warnings, updatedAt: now.toISOString(),
      });
      const count = generateDoses(ctx, record, patient, now);
      if (scheduleVisit) ensurePrescriptionVisit(ctx, record, req.actor.id);
      audit(ctx, req, patient.id, 'PRESCRIPTION_CONFIRMED', 'Prescription', prescription.id);
      audit(ctx, req, patient.id, 'DOSES_GENERATED', 'Prescription', prescription.id, { count });
      if (warnings.length) {
        const alert = createAlert(ctx, {
          patientId: patient.id, type: 'DUPLICATE_INGREDIENT',
          dedupKey: `duplicate-ingredient:${prescription.id}`, message: warnings.join('; '),
        }, now);
        if (alert) alerts.push(alert);
      }
      return record;
    });
    alerts.forEach((alert) => emitAlert(ctx, alert));
    tickMedication(ctx);
    res.status(202).json(serializePrescription(confirmed));
  });

  router.post('/prescriptions/:prescriptionId/extend', ctx.caregiver, (req, res) => {
    const { previousVisitDate, nextVisitDate } = parse(z.object({ previousVisitDate: dateSchema, nextVisitDate: dateSchema }).strict(), req.body);
    const now = ctx.now();
    const today = localDate(now);
    if (nextVisitDate <= today || nextVisitDate <= previousVisitDate) {
      throw new ApiError(422, 'INVALID_VISIT_DATE', 'Ngày hẹn mới phải sau hôm nay và sau ngày tái khám cũ');
    }
    const updated = ctx.db.transaction(() => {
      const rx = getPrescription(ctx, req, req.params.prescriptionId);
      const otherOrders = ctx.db.list('prescriptions', { patientId: rx.patientId }).filter(other => other.id !== rx.id && !other.deletedAt);
      if (!['ACTIVE', 'EXPIRED'].includes(rx.status) || otherOrders.some(other => other.status === 'ACTIVE' ||
          (rx.status === 'EXPIRED' && other.status === 'EXPIRED' && other.nextVisitDate > rx.nextVisitDate))) {
        throw new ApiError(409, 'PRESCRIPTION_NOT_CURRENT', 'Chỉ được tiếp tục đơn đang dùng hoặc đơn vừa hết hạn gần nhất');
      }
      if (rx.nextVisitDate === nextVisitDate) return rx;
      if (rx.nextVisitDate !== previousVisitDate) throw new ApiError(409, 'PRESCRIPTION_CHANGED', 'Ngày hẹn đã thay đổi. Vui lòng tải lại đơn.');
      const patient = ctx.db.get('patients', rx.patientId);
      const startDate = previousVisitDate < today ? today : shiftDate(previousVisitDate, 1);
      // Older items inherit the profile's reminder times. Use their actual scheduled times
      // so a subsequent change to the profile does not alter the renewed regimen.
      const timesByItem = new Map();
      for (const dose of ctx.db.list('doses', { prescriptionId: rx.id, date: previousVisitDate })) {
        const times = timesByItem.get(dose.prescriptionItemId) || {};
        times[dose.slot] = new Date(Date.parse(dose.scheduledAt) + 7 * 3600_000).toISOString().slice(11, 16);
        timesByItem.set(dose.prescriptionItemId, times);
      }
      const items = rx.items.map(item => ({ ...item, times: { ...timesByItem.get(item.id), ...item.times } }));
      const count = generateDoses(ctx, { ...rx, startDate, nextVisitDate, items }, patient, now, now);
      const record = ctx.db.update('prescriptions', rx.id, { nextVisitDate, status: 'ACTIVE', updatedAt: now.toISOString() });
      for (const visit of ctx.db.list('appointments', { patientId: rx.patientId, prescriptionId: rx.id, visitDate: previousVisitDate })) {
        if (visit.status === 'DONE') continue;
        ctx.db.update('appointments', visit.id, { status: 'DONE', updatedAt: now.toISOString() });
        audit(ctx, req, rx.patientId, 'APPOINTMENT_UPDATED', 'Appointment', visit.id);
      }
      ensurePrescriptionVisit(ctx, record, req.actor.id);
      audit(ctx, req, rx.patientId, 'PRESCRIPTION_EXTENDED', 'Prescription', rx.id, { previousVisitDate, nextVisitDate, count });
      return record;
    });
    res.json(serializePrescription(updated));
  });

  router.get('/patients/:patientId/doses', ctx.caregiver, (req, res) => {
    const patientId = parse(idSchema, req.params.patientId);
    ctx.patientAccess(req, patientId);
    const query = parse(z.object({
      from: dateSchema, to: dateSchema, status: z.enum(DOSE_STATUSES).optional(),
    }).strict().refine((value) => value.to >= value.from, { path: ['to'], message: 'Ngày kết thúc phải từ ngày bắt đầu trở đi' }), req.query);
    tickMedication(ctx);
    const doses = ctx.db.list('doses', { patientId }).filter((dose) => (
      dose.date >= query.from && dose.date <= query.to && (!query.status || dose.status === query.status)
    )).sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt) || a.id.localeCompare(b.id));
    const deletedIds = new Set(ctx.db.list('prescriptions', { patientId }).filter(rx => rx.deletedAt).map(rx => rx.id));
    res.json(doses.map(dose => ({ ...serializeDose(ctx, dose), prescriptionDeleted: deletedIds.has(dose.prescriptionId) })));
  });

  function deviceDoses(actor, inRange) {
    return ctx.db.list('doses', { patientId: actor.patientId }).filter(inRange)
      .filter(dose => dose.lastConfirmationId || !ctx.db.get('prescriptions', dose.prescriptionId)?.deletedAt)
      .sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt) || a.id.localeCompare(b.id))
      .map(dose => ({
        ...serializeDose(ctx, dose),
        ...(actor.role === 'DELEGATE' ? { unconfirmedReminderAt: dose.unconfirmedReminderAt ?? null } : {}),
      }));
  }

  router.get('/device/doses/today', ctx.device, (req, res) => {
    tickMedication(ctx);
    const now = ctx.now();
    const today = localDate(now);
    res.json(deviceDoses(req.actor, dose => dose.date === today || Math.abs(Date.parse(dose.scheduledAt) - now) <= WINDOW_MS));
  });

  router.get('/device/doses/schedule', ctx.device, (req, res) => {
    tickMedication(ctx);
    const fromDate = localDate(ctx.now());
    const toDate = shiftDate(fromDate, 6);
    // Include adjacent doses whose confirmation window crosses midnight.
    const start = Date.parse(`${fromDate}T00:00:00+07:00`) - WINDOW_MS;
    const end = Date.parse(`${shiftDate(toDate, 1)}T00:00:00+07:00`) + WINDOW_MS;
    const doses = deviceDoses(req.actor, dose => {
      const scheduled = Date.parse(dose.scheduledAt);
      return dose.status !== 'CANCELLED' && scheduled >= start && scheduled < end;
    });
    const appointments = ctx.db.list('appointments', { patientId: req.actor.patientId, status: 'UPCOMING' })
      .filter(visit => visit.visitDate >= fromDate).sort((a, b) => a.visitDate.localeCompare(b.visitDate))
      .map(({ id, visitDate, remindDaysBefore, note }) => ({ id, visitDate, remindDaysBefore, note }));
    res.json({ fromDate, toDate, doses, appointments });
  });

  function recordConfirmation(req, res, correction = false) {
    const doseId = parse(idSchema, req.params.doseId);
    const input = parse(correction ? confirmationSchema.extend({ takenAt: z.string().datetime({ offset: true }), correctsConfirmationId: idSchema }) : confirmationSchema, req.body ?? {});
    if (!correction && input.correctsConfirmationId) throw new ApiError(403, 'CORRECTION_FORBIDDEN', 'Chỉ người chăm sóc quản lý hồ sơ được đính chính giờ uống');
    const existing = ctx.db.get('doses', doseId);
    if (!existing) throw new ApiError(404, 'DOSE_NOT_FOUND', 'Không tìm thấy cữ thuốc');
    if (req.actor.role === 'CAREGIVER') ctx.patientAccess(req, existing.patientId);
    else if (existing.patientId !== req.actor.patientId) throw new ApiError(403, 'FORBIDDEN', 'Thiết bị không có quyền trên cữ thuốc này');
    req.auditContext = { patientId: existing.patientId, targetType: 'Dose', targetId: existing.id };
    if (!correction && ctx.db.get('prescriptions', existing.prescriptionId)?.deletedAt) {
      throw new ApiError(409, 'DOSE_CANCELLED', 'Đơn thuốc đã bị xóa, không thể xác nhận cữ này');
    }
    tickMedication(ctx);
    const now = ctx.now();
    let takenAt = input.takenAt ? new Date(input.takenAt) : now;
    // Cho phép dung sai lệch đồng hồ nhỏ (<= 5 giây) khi thiết bị gửi lại xác nhận ngoại tuyến.
    if (!correction && input.takenAt && takenAt.getTime() > now.getTime() && takenAt.getTime() - now.getTime() <= 5_000) {
      takenAt = now;
    }
    const dose = ctx.db.get('doses', doseId);
    if (dose.status === 'CANCELLED') throw new ApiError(409, 'DOSE_CANCELLED', 'Cữ thuốc đã bị hủy');
    const scheduledMs = Date.parse(dose.scheduledAt);
    if (takenAt.getTime() < scheduledMs - WINDOW_MS || takenAt.getTime() > now.getTime()) {
      throw new ApiError(422, 'INVALID_TAKEN_AT', 'Thời điểm uống phải từ 60 phút trước giờ hẹn đến thời điểm hiện tại');
    }
    if (localDate(takenAt) !== dose.date && Math.abs(takenAt.getTime() - scheduledMs) > WINDOW_MS) {
      throw new ApiError(422, 'CONFIRMATION_OUTSIDE_DOSE_DAY', 'Chỉ ghi nhận thời điểm uống trong ngày của cữ thuốc');
    }
    const maxAgeHours = ctx.config.offlineMaxAgeHours ?? 72;
    if (now.getTime() - takenAt.getTime() > maxAgeHours * 3_600_000) {
      throw new ApiError(422, 'CONFIRMATION_TOO_OLD', `Xác nhận ngoại tuyến phải được gửi trong ${maxAgeHours} giờ`);
    }
    if (input.correctsConfirmationId) {
      const previous = ctx.db.get('confirmations', input.correctsConfirmationId);
      if (!previous || previous.doseId !== doseId || dose.lastConfirmationId !== previous.id) {
        throw new ApiError(409, 'INVALID_CORRECTION', 'Chỉ được đính chính xác nhận mới nhất của cùng cữ thuốc');
      }
    } else if (dose.lastConfirmationId) {
      throw new ApiError(409, 'DOSE_ALREADY_CONFIRMED', 'Cữ thuốc này đã được xác nhận');
    }
    // The editor is recorded as CAREGIVER; retain who made the original confirmation.
    const original = correction ? ctx.db.list('confirmations', { doseId }).find(record => !record.correctsConfirmationId) : null;
    const confirmedByRole = original?.actorRole || req.actor.role;
    const resultingStatus = takenAt.getTime() > scheduledMs + WINDOW_MS
      ? 'LATE_CONFIRMED'
      : confirmedByRole === 'PATIENT' ? 'TAKEN' : 'TAKEN_BY_DELEGATE';
    const confirmation = ctx.db.transaction(() => {
      const created = ctx.db.insert('confirmations', {
        id: newId(), doseId, patientId: dose.patientId, actorRole: req.actor.role, actorId: req.actor.id,
        takenAt: takenAt.toISOString(), recordedAt: now.toISOString(), resultingStatus,
        correctsConfirmationId: input.correctsConfirmationId ?? null,
      });
      ctx.db.update('doses', dose.id, { status: resultingStatus, lastConfirmationId: created.id });
      audit(ctx, req, dose.patientId, input.correctsConfirmationId ? 'DOSE_CONFIRMATION_CORRECTED' : 'DOSE_CONFIRMED', 'Dose', dose.id);
      return created;
    });
    res.status(201).json(confirmation);
  }
  router.post('/doses/:doseId/confirmations', ctx.confirmationActor, (req, res) => recordConfirmation(req, res));
  router.post('/doses/:doseId/corrections', ctx.caregiver, (req, res) => recordConfirmation(req, res, true));

  // Caregiver view of the append-only chain: original record and every correction.
  router.get('/doses/:doseId/confirmations', ctx.caregiver, (req, res) => {
    const dose = ctx.db.get('doses', parse(idSchema, req.params.doseId));
    if (!dose) throw new ApiError(404, 'DOSE_NOT_FOUND', 'Không tìm thấy cữ thuốc');
    ctx.patientAccess(req, dose.patientId);
    // Follow the correction links from the original record so the order is exact even when
    // several records share a timestamp.
    const records = ctx.db.list('confirmations', { doseId: dose.id });
    const successor = new Map(records.filter((item) => item.correctsConfirmationId).map((item) => [item.correctsConfirmationId, item]));
    const chain = [];
    for (let item = records.find((r) => !r.correctsConfirmationId); item; item = successor.get(item.id)) chain.push(item);
    res.json(chain.map((item) => serializeConfirmation(ctx, item)));
  });

  // US-10: "when did I last take my medicine?" may refer to yesterday, beyond /device/doses/today.
  router.get('/device/doses/last-confirmed', ctx.device, (req, res) => {
    tickMedication(ctx);
    const nowMs = +ctx.now();
    const confirmed = ctx.db.list('doses', { patientId: req.actor.patientId })
      .filter((dose) => dose.lastConfirmationId && ['TAKEN', 'TAKEN_BY_DELEGATE', 'LATE_CONFIRMED'].includes(dose.status))
      .map((dose) => ({ dose, confirmation: serializeConfirmation(ctx, ctx.db.get('confirmations', dose.lastConfirmationId)) }))
      .filter(({ confirmation }) => Date.parse(confirmation.recordedAt) <= nowMs && Date.parse(confirmation.takenAt) <= nowMs)
      .sort((a, b) => b.confirmation.takenAt.localeCompare(a.confirmation.takenAt));
    const latest = confirmed[0];
    if (!latest) return res.json(null);
    const sameSlot = confirmed.filter(({ dose }) => dose.scheduledAt === latest.dose.scheduledAt && dose.slot === latest.dose.slot);
    res.json({
      date: latest.dose.date, slot: latest.dose.slot, takenAt: latest.confirmation.takenAt,
      actorRole: latest.confirmation.actorRole, actorLabel: latest.confirmation.actorLabel,
      drugs: sameSlot.map(({ dose }) => dose.drugDisplayName),
    });
  });

  // These methods are explicitly refused: history can only be corrected by appending.
  const getDeviceConfirmation = (req) => {
    const confirmationId = parse(idSchema, req.params.confirmationId);
    const confirmation = ctx.db.get('confirmations', confirmationId);
    if (!confirmation) throw new ApiError(404, 'CONFIRMATION_NOT_FOUND', 'Không tìm thấy xác nhận');
    if (confirmation.patientId !== req.actor.patientId) throw new ApiError(403, 'FORBIDDEN', 'Thiết bị không có quyền trên xác nhận này');
    if (req.params.doseId && parse(idSchema, req.params.doseId) !== confirmation.doseId) {
      throw new ApiError(404, 'CONFIRMATION_NOT_FOUND', 'Không tìm thấy xác nhận trong cữ thuốc này');
    }
    req.auditContext = { patientId: confirmation.patientId, targetType: 'Confirmation', targetId: confirmation.id };
    return confirmation;
  };
  const rejectConfirmationMutation = (req, res) => {
    getDeviceConfirmation(req);
    res.set('Allow', 'GET');
    throw new ApiError(405, 'CONFIRMATION_IMMUTABLE', 'Không được sửa hoặc xóa xác nhận; hãy tạo bản ghi đính chính mới');
  };
  for (const path of ['/confirmations/:confirmationId', '/doses/:doseId/confirmations/:confirmationId']) {
    router.get(path, ctx.device, (req, res) => res.json(getDeviceConfirmation(req)));
    router.patch(path, ctx.device, rejectConfirmationMutation);
    router.delete(path, ctx.device, rejectConfirmationMutation);
  }

  router.get('/patients/:patientId/adherence/summary', ctx.caregiver, (req, res) => {
    const patientId = parse(idSchema, req.params.patientId);
    ctx.patientAccess(req, patientId);
    const query = parse(z.object({ days: z.coerce.number().refine((value) => [7, 30, 90].includes(value)).default(30) }).strict(), req.query);
    tickMedication(ctx);
    res.json(adherence(ctx, patientId, query.days, ctx.config.includeLateInRate ?? false));
  });
}
