export type LegalDocumentText = {
  title: string;
  sections: Array<{ heading: string; paragraphs: string[] }>;
};
