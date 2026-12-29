import { z } from "zod"
import { SYNC_ENTITY_TYPES, SYNC_PROTOCOL_VERSION } from "../constants/sync.constants"

export const SyncPlatformSchema = z.enum(["desktop", "mobile"])

export const EncryptedEnvelopeSchema = z.object({
	nonce: z.string().min(1),
	ciphertext: z.string().min(1),
})

export const SyncCategorySchema = z.object({
	syncId: z.string().min(1),
	name: z.string().min(1),
	color: z.string().min(1),
	monthlyLimit: z.number().nullable(),
	updatedAtHlc: z.string().min(1),
})

export const SyncPlanningSchema = z.object({
	syncId: z.string().min(1),
	amount: z.number(),
	categorySyncId: z.string().min(1),
	month: z.number().int().min(1).max(12),
	year: z.number().int().min(1900).max(9999),
	updatedAtHlc: z.string().min(1),
})

export const SyncRecurrenceSchema = z.object({
	syncId: z.string().min(1),
	description: z.string(),
	amount: z.number(),
	type: z.number().int(),
	createDate: z.string().min(1),
	dueDate: z.string().min(1),
	nextExecutionDate: z.string().min(1),
	categorySyncIds: z.array(z.string().min(1)),
	createdBy: z.string().nullable().optional(),
	updatedAtHlc: z.string().min(1),
})

export const SyncTransactionSchema = z.object({
	syncId: z.string().min(1),
	description: z.string(),
	amount: z.number(),
	type: z.number().int(),
	createDate: z.string().min(1),
	dueDate: z.string().min(1),
	paymentDate: z.string().nullable(),
	currentInstallment: z.number().nullable(),
	installments: z.number().nullable(),
	installmentCode: z.string().nullable(),
	paymentMethod: z.string().nullable(),
	createdBy: z.string().nullable().optional(),
	categorySyncIds: z.array(z.string().min(1)),
	updatedAtHlc: z.string().min(1),
	paymentUpdatedAtHlc: z.string().optional(),
})

export const SyncTombstoneSchema = z.object({
	entityType: z.enum(SYNC_ENTITY_TYPES),
	syncId: z.string().min(1),
	deletedAtHlc: z.string().min(1),
})

export const SyncChangeBatchSchema = z.object({
	categories: z.array(SyncCategorySchema),
	plannings: z.array(SyncPlanningSchema),
	recurrences: z.array(SyncRecurrenceSchema),
	transactions: z.array(SyncTransactionSchema),
	tombstones: z.array(SyncTombstoneSchema),
})

export const SyncExchangePayloadSchema = z.object({
	protocolVersion: z.literal(SYNC_PROTOCOL_VERSION),
	senderDeviceId: z.string().min(1),
	senderDeviceName: z.string().min(1),
	senderPlatform: SyncPlatformSchema,
	senderHlc: z.string(),
	sinceHlc: z.string(),
	changes: SyncChangeBatchSchema,
})

export const SyncExchangeResponsePayloadSchema = z.object({
	protocolVersion: z.literal(SYNC_PROTOCOL_VERSION),
	responderDeviceId: z.string().min(1),
	responderDeviceName: z.string().min(1),
	responderPlatform: SyncPlatformSchema,
	responderHlc: z.string(),
	appliedCount: z.number().int().min(0),
	changes: SyncChangeBatchSchema,
})

export const PairRequestSchema = z.object({
	protocolVersion: z.literal(SYNC_PROTOCOL_VERSION),
	sessionId: z.string().min(1).optional(),
	deviceId: z.string().min(1),
	deviceName: z.string().min(1),
	platform: SyncPlatformSchema,
	publicKeyB64: z.string().min(1),
	pinProof: z.string().min(1),
})

export const PairResponseSchema = z.object({
	protocolVersion: z.literal(SYNC_PROTOCOL_VERSION),
	hostPublicKeyB64: z.string().min(1),
	encryptedPayload: EncryptedEnvelopeSchema,
})

export const PairSecretPayloadSchema = z.object({
	syncGroupId: z.string().min(1),
	groupSecretB64: z.string().min(1),
	hostDeviceId: z.string().min(1),
	hostDeviceName: z.string().min(1),
	hostPlatform: SyncPlatformSchema,
})

export const SyncWireEnvelopeSchema = z.object({
	protocolVersion: z.literal(SYNC_PROTOCOL_VERSION),
	groupHash: z.string().min(1),
	senderDeviceId: z.string().min(1),
	envelope: EncryptedEnvelopeSchema,
})

export type SyncCategory = z.infer<typeof SyncCategorySchema>
export type SyncPlanning = z.infer<typeof SyncPlanningSchema>
export type SyncRecurrence = z.infer<typeof SyncRecurrenceSchema>
export type SyncTransaction = z.infer<typeof SyncTransactionSchema>
export type SyncTombstonePayload = z.infer<typeof SyncTombstoneSchema>
export type SyncChangeBatch = z.infer<typeof SyncChangeBatchSchema>
export type SyncExchangePayload = z.infer<typeof SyncExchangePayloadSchema>
export type SyncExchangeResponsePayload = z.infer<typeof SyncExchangeResponsePayloadSchema>
export type PairRequest = z.infer<typeof PairRequestSchema>
export type PairResponse = z.infer<typeof PairResponseSchema>
export type PairSecretPayload = z.infer<typeof PairSecretPayloadSchema>
export type SyncWireEnvelope = z.infer<typeof SyncWireEnvelopeSchema>
