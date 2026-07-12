import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { createEncryptedStorage } from "@/lib/encryptedStorage";
import type {
  TokenResearch,
  ConvictionLevel,
  RiskLevel,
  BuyTarget,
  SellTarget,
  TimelineEntry,
} from "@/types/research";

function genId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

interface ResearchStore {
  research: Record<string, TokenResearch>;

  // CRUD
  getResearch: (tokenId: string) => TokenResearch | undefined;
  getAllResearch: () => TokenResearch[];
  getRecentResearch: (limit?: number) => TokenResearch[];

  initResearch: (tokenId: string, name: string, symbol: string, image?: string) => void;
  deleteResearch: (tokenId: string) => void;

  // Notes
  updateNotes: (tokenId: string, notes: string) => void;

  // Buy/Sell targets
  addBuyTarget: (tokenId: string, price: number, note: string) => void;
  removeBuyTarget: (tokenId: string, targetId: string) => void;
  addSellTarget: (tokenId: string, price: number, note: string) => void;
  removeSellTarget: (tokenId: string, targetId: string) => void;

  // Conviction & Risk
  setConviction: (tokenId: string, level: ConvictionLevel) => void;
  setRiskLevel: (tokenId: string, level: RiskLevel) => void;
  setRiskNotes: (tokenId: string, notes: string) => void;

  // Tags
  addTag: (tokenId: string, tag: string) => void;
  removeTag: (tokenId: string, tag: string) => void;

  // Timeline
  addTimelineEntry: (tokenId: string, action: string, details: string) => void;

  // Export / Import
  exportData: () => string;
  importData: (json: string) => void;
}

function touchResearch(
  state: ResearchStore,
  tokenId: string,
  updater: (r: TokenResearch) => Partial<TokenResearch>
): Partial<ResearchStore> {
  const existing = state.research[tokenId];
  if (!existing) return {};
  const updated = {
    ...existing,
    ...updater(existing),
    updatedAt: Date.now(),
  };
  return { research: { ...state.research, [tokenId]: updated } };
}

export const useResearchStore = create<ResearchStore>()(
  persist(
    (set, get) => ({
      research: {},

      getResearch: (tokenId) => get().research[tokenId],
      getAllResearch: () =>
        Object.values(get().research).sort(
          (a, b) => b.updatedAt - a.updatedAt
        ),
      getRecentResearch: (limit = 5) =>
        Object.values(get().research)
          .sort((a, b) => b.updatedAt - a.updatedAt)
          .slice(0, limit),

      initResearch: (tokenId, name, symbol, image) =>
        set((s) => {
          if (s.research[tokenId]) return s;
          const now = Date.now();
          const newResearch: TokenResearch = {
            tokenId,
            tokenName: name,
            tokenSymbol: symbol.toUpperCase(),
            tokenImage: image,
            notes: "",
            buyTargets: [],
            sellTargets: [],
            conviction: 3,
            riskLevel: "medium",
            riskNotes: "",
            tags: [],
            timeline: [
              {
                id: genId(),
                action: "Research Started",
                timestamp: now,
                details: `Started researching ${name} (${symbol.toUpperCase()})`,
              },
            ],
            createdAt: now,
            updatedAt: now,
          };
          return { research: { ...s.research, [tokenId]: newResearch } };
        }),

      deleteResearch: (tokenId) =>
        set((s) => {
          const { [tokenId]: _, ...rest } = s.research;
          return { research: rest };
        }),

      updateNotes: (tokenId, notes) =>
        set((s) => touchResearch(s, tokenId, () => ({ notes }))),

      addBuyTarget: (tokenId, price, note) =>
        set((s) =>
          touchResearch(s, tokenId, (r) => ({
            buyTargets: [
              ...r.buyTargets,
              { id: genId(), price, note, createdAt: Date.now() },
            ],
            timeline: [
              ...r.timeline,
              {
                id: genId(),
                action: "Buy Target Added",
                timestamp: Date.now(),
                details: `Set buy target at $${price.toLocaleString()}`,
              },
            ],
          }))
        ),

      removeBuyTarget: (tokenId, targetId) =>
        set((s) =>
          touchResearch(s, tokenId, (r) => ({
            buyTargets: r.buyTargets.filter((t) => t.id !== targetId),
          }))
        ),

      addSellTarget: (tokenId, price, note) =>
        set((s) =>
          touchResearch(s, tokenId, (r) => ({
            sellTargets: [
              ...r.sellTargets,
              { id: genId(), price, note, createdAt: Date.now() },
            ],
            timeline: [
              ...r.timeline,
              {
                id: genId(),
                action: "Sell Target Added",
                timestamp: Date.now(),
                details: `Set sell target at $${price.toLocaleString()}`,
              },
            ],
          }))
        ),

      removeSellTarget: (tokenId, targetId) =>
        set((s) =>
          touchResearch(s, tokenId, (r) => ({
            sellTargets: r.sellTargets.filter((t) => t.id !== targetId),
          }))
        ),

      setConviction: (tokenId, level) =>
        set((s) =>
          touchResearch(s, tokenId, (r) => ({
            conviction: level,
            timeline: [
              ...r.timeline,
              {
                id: genId(),
                action: "Conviction Updated",
                timestamp: Date.now(),
                details: `Set conviction level to ${level}/5`,
              },
            ],
          }))
        ),

      setRiskLevel: (tokenId, level) =>
        set((s) =>
          touchResearch(s, tokenId, (r) => ({
            riskLevel: level,
            timeline: [
              ...r.timeline,
              {
                id: genId(),
                action: "Risk Assessment Updated",
                timestamp: Date.now(),
                details: `Set risk level to ${level}`,
              },
            ],
          }))
        ),

      setRiskNotes: (tokenId, notes) =>
        set((s) => touchResearch(s, tokenId, () => ({ riskNotes: notes }))),

      addTag: (tokenId, tag) =>
        set((s) =>
          touchResearch(s, tokenId, (r) => ({
            tags: r.tags.includes(tag) ? r.tags : [...r.tags, tag],
          }))
        ),

      removeTag: (tokenId, tag) =>
        set((s) =>
          touchResearch(s, tokenId, (r) => ({
            tags: r.tags.filter((t) => t !== tag),
          }))
        ),

      addTimelineEntry: (tokenId, action, details) =>
        set((s) =>
          touchResearch(s, tokenId, (r) => ({
            timeline: [
              ...r.timeline,
              { id: genId(), action, timestamp: Date.now(), details },
            ],
          }))
        ),

      exportData: () => JSON.stringify(get().research, null, 2),
      importData: (json) => {
        try {
          const data = JSON.parse(json);
          set({ research: data });
        } catch {
          console.error("Invalid import data");
        }
      },
    }),
    {
      name: "alphavault-research",
      storage: createJSONStorage(() => createEncryptedStorage()),
    }
  )
);
