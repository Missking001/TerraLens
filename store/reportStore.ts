import { create } from 'zustand';
import type { Report, Photo } from '@/types';

interface ReportSection {
  id: string;
  type: 'summary' | 'category' | 'photo' | 'closing';
  content: any; // Can be detailed later based on specific section requirements
}

interface ReportState {
  report: Report | null;
  sections: ReportSection[];
  setReport: (report: Report) => void;
  reorderSections: (from: number, to: number) => void;
  updateSection: (sectionId: string, field: string, value: string) => void;
  clearReport: () => void;
}

export const useReportStore = create<ReportState>((set) => ({
  report: null,
  sections: [],
  setReport: (report) => set({ report }),
  reorderSections: (from, to) =>
    set((state) => {
      const newSections = [...state.sections];
      const [moved] = newSections.splice(from, 1);
      newSections.splice(to, 0, moved);
      return { sections: newSections };
    }),
  updateSection: (sectionId, field, value) =>
    set((state) => ({
      sections: state.sections.map((sec) =>
        sec.id === sectionId ? { ...sec, content: { ...sec.content, [field]: value } } : sec
      ),
    })),
  clearReport: () => set({ report: null, sections: [] }),
}));
