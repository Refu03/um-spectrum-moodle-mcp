export type DocumentUnitType = "page" | "slide" | "sheet" | "section";

export interface DocumentMetadata {
  filename: string;
  mimeType: string;
  extension: string;
  sizeBytes: number;
  sourceUrl?: string;
  courseId?: number;
  courseName?: string;
  sectionName?: string;
  moduleId?: number;
  moduleName?: string;
  totalUnits?: number;
  unitType?: DocumentUnitType;
}

export interface DocumentUnit {
  unitNumber: number;
  unitType: DocumentUnitType;
  label: string;
  text: string;
}

export interface DocumentChunk {
  chunkIndex: number;
  unitNumber?: number;
  unitType?: DocumentUnitType;
  unitLabel?: string;
  text: string;
  metadata: DocumentMetadata;
}
