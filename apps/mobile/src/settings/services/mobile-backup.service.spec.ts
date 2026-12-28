import { BackupImportSummary, BackupService } from "@cash-fluence/core"
import * as DocumentPicker from "expo-document-picker"
import { File, Paths } from "expo-file-system"
import * as Sharing from "expo-sharing"
import { MobileBackupService } from "./mobile-backup.service"

const createMockBackupService = () =>
	({
		exportJson: jest.fn(async () => '{"format":"cash-fluence-backup","version":1}'),
		importJson: jest.fn(
			async (): Promise<BackupImportSummary> => ({
				categories: 2,
				transactions: 5,
				transactionCategories: 3,
				plannings: 1,
				recurrences: 1,
				recurrenceCategories: 1,
			})
		),
	}) as unknown as BackupService & {
		exportJson: jest.Mock<Promise<string>, []>
		importJson: jest.Mock<Promise<BackupImportSummary>, [string]>
	}

describe("MobileBackupService", () => {
	beforeEach(() => {
		jest.clearAllMocks()
	})

	it("exports JSON backup to cache file and opens OS share sheet using default Expo adapters", async () => {
		const backupService = createMockBackupService()
		const service = new MobileBackupService({
			backupService,
			now: () => new Date(2026, 3, 15, 10, 30, 0),
		})

		const result = await service.exportBackup()

		expect(backupService.exportJson).toHaveBeenCalledTimes(1)
		expect(result).toEqual({
			fileName: "cash-fluence-backup-2026-04-15.json",
			uri: "file:///cache/cash-fluence-backup-2026-04-15.json",
		})
		const writtenFile = new File(Paths.cache, "cash-fluence-backup-2026-04-15.json")
		await expect(writtenFile.text()).resolves.toBe('{"format":"cash-fluence-backup","version":1}')
		expect(Sharing.isAvailableAsync).toHaveBeenCalledTimes(1)
		expect(Sharing.shareAsync).toHaveBeenCalledWith("file:///cache/cash-fluence-backup-2026-04-15.json", {
			mimeType: "application/json",
			dialogTitle: "Exportar backup",
		})
	})

	it("throws a clear PT-BR error when sharing is unavailable on the device", async () => {
		const backupService = createMockBackupService()
		jest.mocked(Sharing.isAvailableAsync).mockResolvedValueOnce(false)
		const service = new MobileBackupService({
			backupService,
			now: () => new Date(2026, 3, 15),
		})

		await expect(service.exportBackup()).rejects.toThrow("Compartilhamento não disponível neste dispositivo.")
		expect(Sharing.shareAsync).not.toHaveBeenCalled()
	})

	it("returns canceled without reading or mutating when document picker is canceled", async () => {
		const backupService = createMockBackupService()
		const readFileText = jest.fn()
		jest.mocked(DocumentPicker.getDocumentAsync).mockResolvedValueOnce({
			canceled: true,
			assets: null,
		})
		const service = new MobileBackupService({
			backupService,
			readFileText,
		})

		const result = await service.pickImportBackup()

		expect(DocumentPicker.getDocumentAsync).toHaveBeenCalledWith({
			type: ["application/json", "public.json", "*/*"],
			copyToCacheDirectory: true,
		})
		expect(result).toEqual({ canceled: true })
		expect(readFileText).not.toHaveBeenCalled()
		expect(backupService.importJson).not.toHaveBeenCalled()
	})

	it("picks a backup file and reads its text without importing yet", async () => {
		const backupService = createMockBackupService()
		const pickedUri = "file:///cache/backup-import.json"
		await new File(pickedUri).write('{"format":"cash-fluence-backup","version":1}')
		jest.mocked(DocumentPicker.getDocumentAsync).mockResolvedValueOnce({
			canceled: false,
			assets: [
				{
					name: "backup-import.json",
					uri: pickedUri,
					lastModified: 1700000000000,
				},
			],
		})
		const service = new MobileBackupService({ backupService })

		const result = await service.pickImportBackup()

		expect(result).toEqual({
			canceled: false,
			fileName: "backup-import.json",
			rawJson: '{"format":"cash-fluence-backup","version":1}',
		})
		expect(backupService.importJson).not.toHaveBeenCalled()
	})

	it("confirms import by delegating raw JSON to backupService.importJson", async () => {
		const backupService = createMockBackupService()
		const service = new MobileBackupService({ backupService })

		const summary = await service.confirmImportBackup('{"raw":true}')

		expect(backupService.importJson).toHaveBeenCalledWith('{"raw":true}')
		expect(summary).toEqual({
			categories: 2,
			transactions: 5,
			transactionCategories: 3,
			plannings: 1,
			recurrences: 1,
			recurrenceCategories: 1,
		})
	})

	it("supports custom injected file and share adapters", async () => {
		const backupService = createMockBackupService()
		const writeTempBackupFile = jest.fn(async (fileName: string) => `custom://${fileName}`)
		const shareFile = jest.fn(async () => undefined)
		const pickBackupFile = jest.fn(async () => ({
			canceled: false as const,
			assets: [{ name: "custom.json", uri: "custom://in.json", lastModified: 1 }],
		}))
		const readFileText = jest.fn(async () => "custom-json")

		const service = new MobileBackupService({
			backupService,
			writeTempBackupFile,
			shareFile,
			pickBackupFile,
			readFileText,
			now: () => new Date(2026, 0, 5),
		})

		const exported = await service.exportBackup()
		expect(exported).toEqual({
			fileName: "cash-fluence-backup-2026-01-05.json",
			uri: "custom://cash-fluence-backup-2026-01-05.json",
		})
		expect(writeTempBackupFile).toHaveBeenCalledWith(
			"cash-fluence-backup-2026-01-05.json",
			'{"format":"cash-fluence-backup","version":1}'
		)
		expect(shareFile).toHaveBeenCalledWith("custom://cash-fluence-backup-2026-01-05.json")

		const picked = await service.pickImportBackup()
		expect(picked).toEqual({
			canceled: false,
			fileName: "custom.json",
			rawJson: "custom-json",
		})
		expect(readFileText).toHaveBeenCalledWith("custom://in.json")
	})
})
