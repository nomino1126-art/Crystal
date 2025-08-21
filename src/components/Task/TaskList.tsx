"use client";

import React, { useMemo } from "react";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useEditDialogStore } from "@/app/stores/task-edit-dialog-store";
import TaskEditDialog from "./TaskEditDialog";
import { useQuery } from "@tanstack/react-query";
import { getAllTasks } from "@/app/_actions/taskActions";
import TaskPagination from "./TaskPagination";
import { useTaskListStore } from "@/app/stores/useTaskListStore";
import { useEmployeeStore } from "@/app/stores/employee-store";
import { formatInTimeZone } from "date-fns-tz";

// const timeZone = process.env.APP_TIMEZONE || "Asia/Ulaanbaatar";

export default function TaskList() {
  const { employeeId, selectedDay, currentPage, itemsPerPage } =
    useTaskListStore();
  const { openTaskDialog } = useEditDialogStore();
  const { employees } = useEmployeeStore();

  const { data, isLoading, error } = useQuery({
    queryKey: ["tasks", { employeeId, selectedDay, currentPage }],
    queryFn: async () => {
      return getAllTasks(employeeId, selectedDay, currentPage, itemsPerPage);
    },
    staleTime: 60 * 1000,
  });

  const tasks = data?.tasks || [];
  const totalPages = data?.totalPages || 1;

  const employeeMap = useMemo(() => {
    const map = new Map<string, string>();
    employees.forEach((e) => map.set(e.id, e.name));
    return map;
  }, [employees]);

  const employeeIdToName = (empId: string): string =>
    employeeMap.get(empId) || "-";

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto py-6 text-center">Уншиж байна...</div>
    );
  }

  if (error) {
    return (
      <div className="max-w-5xl mx-auto py-6 text-center text-red-500">
        Алдаа: {(error as Error).message}
      </div>
    );
  }

  return (
    <>
      <div className="max-w-5xl mx-auto overflow-x-auto">
        <Table>
          <TableCaption>
            {tasks.length === 0 && !isLoading ? "Бүртгэл олдсонгүй" : ""}
          </TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead>Цаг</TableHead>
              <TableHead>Үйлчлүүлэгч</TableHead>
              <TableHead>Ирсэн</TableHead>
              <TableHead>Төлбөр</TableHead>
              <TableHead>Тэмдэглэл</TableHead>
              <TableHead>Х/Ажилтан</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tasks.map((task) => {
   
              return (
                <TableRow
                  className="cursor-pointer hover:bg-slate-100"
                  key={task.id}
                  onClick={() => openTaskDialog(task)}
                >
                  <TableCell>
                    {formatInTimeZone(new Date(task.datetime), "UTC", "HH:mm")}
                  </TableCell>
                  <TableCell>{task.customer}</TableCell>
                  <TableCell>
                    {task.arrived === "yes"
                      ? "Тийм"
                      : task.arrived === "no"
                      ? "Үгүй"
                      : "Сонголтгүй"}
                  </TableCell>
                  <TableCell>{task.payment || "-"}</TableCell>
                  <TableCell>{task.note || "-"}</TableCell>
                  <TableCell>
                    {task.employeeId && employeeIdToName(task.employeeId)}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
      <TaskPagination totalPages={totalPages} />
      <TaskEditDialog />
    </>
  );
}
