"use client";

import { useState, useEffect, useMemo } from "react";
import { addDays, subWeeks, addWeeks } from "date-fns";
import { formatInTimeZone, toZonedTime } from "date-fns-tz";
import { motion, AnimatePresence } from "framer-motion";
import { mn } from "date-fns/locale";
import {
  AlignHorizontalSpaceAround,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useTaskListStore } from "@/app/stores/useTaskListStore";

// Цагийн бүсийг тодорхойлох
const timeZone = process.env.NEXT_PUBLIC_APP_TIMEZONE || "Asia/Ulaanbaatar";

const VISIBLE_DAYS_COUNT = 7;

export default function DatePicker() {
  const { selectedDay, setSelectedDay } = useTaskListStore();

  // today's date in timeZone
  const today = useMemo(() => toZonedTime(new Date(), timeZone), []);

  // Parse selectedDay or default to today
  const initialDate = useMemo(() => {
    return selectedDay
      ? toZonedTime(new Date(selectedDay), timeZone)
      : today;
  }, [selectedDay, today]);

  const [selectedDate, setSelectedDate] = useState<Date | null>(initialDate);
  const [currentWeekStart, setCurrentWeekStart] = useState<Date>(initialDate);

  // Харагдах өдрүүдийг тооцоолох
  const visibleDays = useMemo(
    () => Array.from({ length: VISIBLE_DAYS_COUNT }, (_, i) => addDays(currentWeekStart, i)),
    [currentWeekStart]
  );

  const handleDayClick = (day: Date) => {
    setSelectedDate(day);
    setSelectedDay(formatInTimeZone(day, timeZone, "yyyy-MM-dd"));
  };

  const goToToday = () => {
    setCurrentWeekStart(today);
    setSelectedDate(today);
    setSelectedDay(formatInTimeZone(today, timeZone, "yyyy-MM-dd"));
  };

  const goToPreviousWeek = () => {
    setCurrentWeekStart((prev) => subWeeks(prev, 1));
  };

  const goToNextWeek = () => {
    setCurrentWeekStart((prev) => addWeeks(prev, 1));
  };

  useEffect(() => {
    if (selectedDay) {
      const zonedSelected = toZonedTime(new Date(selectedDay), timeZone);
      const currentFormatted = formatInTimeZone(selectedDate || today, timeZone, "yyyy-MM-dd");
      const newFormatted = formatInTimeZone(zonedSelected, timeZone, "yyyy-MM-dd");

      if (newFormatted !== currentFormatted) {
        setSelectedDate(zonedSelected);
        setCurrentWeekStart(zonedSelected);
      }
    }
  }, [selectedDay, selectedDate, today]);

  return (
    <div className="flex flex-col">
      <motion.div className="flex pt-4 pb-2 gap-2 select-none overflow-x-auto md:mx-auto">
        <AnimatePresence initial={false}>
          {visibleDays.map((day) => {
            const isSelected =
              selectedDate &&
              formatInTimeZone(day, timeZone, "yyyy-MM-dd") ===
                formatInTimeZone(selectedDate, timeZone, "yyyy-MM-dd");

            const isTodayDate =
              formatInTimeZone(day, timeZone, "yyyy-MM-dd") ===
              formatInTimeZone(today, timeZone, "yyyy-MM-dd");

            return (
              <motion.div
                key={formatInTimeZone(day, timeZone, "yyyy-MM-dd")}
                className={`flex-shrink-0 w-24 h-24 rounded-lg p-2 flex flex-col items-center justify-center cursor-pointer transition-colors duration-200 ${
                  isSelected
                    ? "bg-blue-500 text-white shadow-md"
                    : isTodayDate
                    ? "bg-green-100 text-green-800"
                    : "bg-white hover:bg-gray-100 border"
                }`}
                onClick={() => handleDayClick(day)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <span className="font-bold text-lg">
                  {formatInTimeZone(day, timeZone, "dd", { locale: mn })}
                </span>
                <span className="text-sm">
                  {formatInTimeZone(day, timeZone, "EEE", { locale: mn }).slice(0, 3)}
                </span>
                <span className="text-xs opacity-75">
                  {formatInTimeZone(day, timeZone, "yyyy-MM", { locale: mn })}
                </span>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </motion.div>

      <div className="flex justify-between py-4 mx-auto items-center gap-2">
        <div className="flex gap-2 justify-center">
          <button
            onClick={goToToday}
            className="px-4 py-2 bg-blue-500 cursor-pointer text-white rounded-lg hover:bg-blue-600 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <AlignHorizontalSpaceAround />
          </button>
          <button
            onClick={goToPreviousWeek}
            className="px-4 py-2 bg-blue-500 cursor-pointer text-white rounded-lg hover:bg-blue-600 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <ChevronLeft />
          </button>
          <button
            onClick={goToNextWeek}
            className="px-4 py-2 bg-blue-500 cursor-pointer text-white rounded-lg hover:bg-blue-600 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <ChevronRight />
          </button>
        </div>
      </div>
    </div>
  );
}
