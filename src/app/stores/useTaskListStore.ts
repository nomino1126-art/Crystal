import { create } from "zustand";
import { formatInTimeZone } from "date-fns-tz";

const timeZone = process.env.NEXT_PUBLIC_APP_TIMEZONE || "Asia/Ulaanbaatar";

// Гадаа Date() → format хийхэд toZonedTime ашиглах шаардлагагүй
// formatInTimeZone нь өөрөө хөрвүүлж чаддаг

interface TaskListFilter {
  employeeId: string | undefined;
  selectedDay: string | undefined;
  currentPage: number;
  itemsPerPage: number;
  setEmployeeId: (id: string) => void;
  setSelectedDay: (day: string) => void;
  setCurrentPage: (page: number) => void;
  setItemsPerPage: (count: number) => void;
}

export const useTaskListStore = create<TaskListFilter>((set) => ({
  employeeId: "",
  selectedDay: formatInTimeZone(new Date(), timeZone, "yyyy-MM-dd"),
  currentPage: 1,
  itemsPerPage: 200,
  setEmployeeId: (id) => set({ employeeId: id }),
  setSelectedDay: (date) => set({ selectedDay: date }),
  setCurrentPage: (page) => set({ currentPage: page }),
  setItemsPerPage: (count) => set({ itemsPerPage: count }),
}));
