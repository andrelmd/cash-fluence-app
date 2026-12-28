import { BackupImportSummary, BackupService } from "@cash-fluence/core"
import dayjs from "dayjs"
import * as DocumentPicker from "expo-document-picker"
import { File, Paths } from "expo-file-system"
import * as Sharing from "expo-sharing"

export interface MobileBackupServiceDependencies {
	backupService: BackupService
	writeTempBackupFile?: (fileName: string, content: string) => Promise<string>
	shareFile?: (uri: string) => Promise<void>
	pickBackupFile?: () => Promise<DocumentPicker.DocumentPickerResult>
	readFileText?: (uri: string) => Promise<string>
	now?: () => Date
}

export interface MobileBackupExportResult {
	fileName: string
	uri: string
}

export type MobileBackupPickResult = { canceled: true } | { canceled: false; fileName: string; rawJson: string }

const defaultWriteTempBackupFile = async (fileName: string, content: string): Promise<string> => {
	const file = new File(Paths.cache, fileName)
	await file.write(content)
	return file.uri
}

const defaultShareFile = async (uri: string): Promise<void> => {
	const isAvailable = await Sharing.isAvailableAsync()
	if (!isAvailable) {
		throw new Error("Compartilhamento não disponível neste dispositivo.")
	}

	await Sharing.shareAsync(uri, {
		mimeType: "application/json",
		dialogTitle: "Exportar backup",
	})
}

const defaultPickBackupFile = (): Promise<DocumentPicker.DocumentPickerResult> =>
	DocumentPicker.getDocumentAsync({
		type: ["application/json", "public.json", "*/*"],
		copyToCacheDirectory: true,
	})

const defaultReadFileText = async (uri: string): Promise<string> => new File(uri).text()

export class MobileBackupService {
	private readonly backupService: BackupService
	private readonly writeTempBackupFile: (fileName: string, content: string) => Promise<string>
	private readonly shareFile: (uri: string) => Promise<void>
	private readonly pickBackupFile: () => Promise<DocumentPicker.DocumentPickerResult>
	private readonly readFileText: (uri: string) => Promise<string>
	private readonly now: () => Date

	constructor(dependencies: MobileBackupServiceDependencies) {
		this.backupService = dependencies.backupService
		this.writeTempBackupFile = dependencies.writeTempBackupFile ?? defaultWriteTempBackupFile
		this.shareFile = dependencies.shareFile ?? defaultShareFile
		this.pickBackupFile = dependencies.pickBackupFile ?? defaultPickBackupFile
		this.readFileText = dependencies.readFileText ?? defaultReadFileText
		this.now = dependencies.now ?? (() => new Date())
	}

	async exportBackup(): Promise<MobileBackupExportResult> {
		const json = await this.backupService.exportJson()
		const fileName = `cash-fluence-backup-${dayjs(this.now()).format("YYYY-MM-DD")}.json`
		const uri = await this.writeTempBackupFile(fileName, json)
		await this.shareFile(uri)
		return { fileName, uri }
	}

	async pickImportBackup(): Promise<MobileBackupPickResult> {
		const result = await this.pickBackupFile()
		if (result.canceled || !result.assets?.length) {
			return { canceled: true }
		}

		const asset = result.assets[0]
		const rawJson = await this.readFileText(asset.uri)
		return {
			canceled: false,
			fileName: asset.name,
			rawJson,
		}
	}

	confirmImportBackup(rawJson: string): Promise<BackupImportSummary> {
		return this.backupService.importJson(rawJson)
	}
}
