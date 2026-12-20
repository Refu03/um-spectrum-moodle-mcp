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
  totalPages?: number;
  totalSlides?: number;
  totalSheets?: number;
  totalSections?: number;
  unitType?: DocumentUnitType;
  totalCharacters?: number;
  estimatedTokens?: number;
}

export interface DocumentUnit {
  unitNumber: number;
  unitType: DocumentUnitType;
  label: string;
  text: string;
  extra?: Record<string, unknown>;
}

export interface DocumentOutlineItem {
  unitNumber: number;
  unitType: DocumentUnitType;
  label: string;
  charCount: number;
  preview: string;
  extra?: Record<string, unknown>;
}

export interface DocumentRangeSelection {
  units: DocumentUnit[];
  totalUnits: number;
  totalPages?: number;
  totalSlides?: number;
  totalSheets?: number;
  totalSections?: number;
  unitType: DocumentUnitType | null;
  returnedRange: {
    start: number;
    end: number;
    unitType: DocumentUnitType;
  } | null;
  truncated: boolean;
  truncationReason?: string;
}

export interface DocumentChunk {
  chunkIndex: number;
  unitNumber?: number;
  unitType?: DocumentUnitType;
  unitLabel?: string;
  text: string;
  metadata: DocumentMetadata;
}
