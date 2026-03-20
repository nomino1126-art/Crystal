"use server";

import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { Task, TasksResponse } from "../config/types";
import { Prisma } from "@prisma/client";

import { formatInTimeZone } from "date-fns-tz";
// const timeZone = process.env.NEXT_PUBLIC_APP_TIMEZONE || "Asia/Ulaanbaatar";

const TaskSchema = z.object({
  date: z.string().min(1),
  time: z.string().min(1),
  customer: z.string().min(1),
  arrived: z.enum(["yes", "no", "not"]).optional(),
  payment: z.string().optional(),
  note: z.string().optional(),
  employeeId: z.string().min(1),
});

export type TaskFormInput = z.infer<typeof TaskSchema>;

export async function createTask(formData: TaskFormInput) {
  const validated = TaskSchema.safeParse(formData);
  if (!validated.success) {
    throw new Error("Формын өгөгдөл буруу байна.");
  }

  const { date, time, customer, arrived, payment, note, employeeId } =
    validated.data;
  const datetime = new Date(`${date}T${time}:00`); // UTC гэж үзнэ

  const task = await prisma.task.create({
    data: {
      customer,
      arrived,
      payment,
      note,
      datetime,
      employee: { connect: { id: employeeId } },
    },
  });

  return task;
}

export async function getAllTasks(
  employeeId?: string,
  selectedDay?: string,
  page: number = 1,
  itemsPerPage: number = 10
): Promise<TasksResponse> {
  try {
    const skip = (page - 1) * itemsPerPage;
    const whereClause: Prisma.TaskWhereInput = {};

    if (employeeId) {
      whereClause.employeeId = employeeId;
    }

    if (selectedDay) {
      const startOfDay = new Date(`${selectedDay}T00:00:00Z`);
      const endOfDay = new Date(`${selectedDay}T23:59:59.999Z`);

      whereClause.datetime = {
        gte: startOfDay,
        lte: endOfDay,
      };
    }

    const totalCount = await prisma.task.count({ where: whereClause });

    const tasks = await prisma.task.findMany({
      where: whereClause,
      orderBy: { datetime: "asc" },
      skip,
      take: itemsPerPage,
    });

    return {
      tasks,
      totalCount,
      totalPages: Math.ceil(totalCount / itemsPerPage),
    };
  } catch (error) {
    console.error("Бүртгэлүүдийг татах үед алдаа:", error);
    throw new Error("Бүртгэлийн жагсаалт татаж чадсангүй");
  }
}

export type TaskUpdateInput = z.infer<typeof TaskSchema>;
export async function updateTask(taskId: string, data: TaskUpdateInput) {
  const validated = TaskSchema.safeParse(data);
  if (!validated.success) {
    throw new Error("Өгөгдөл буруу байна.");
  }

  const { date, time, customer, arrived, payment, note, employeeId } =
    validated.data;

  const datetime = formatInTimeZone(
    new Date(`${date}T${time}:00`),
    "UTC",
    "yyyy-MM-dd'T'HH:mm:ss.SSS'Z'"
  );

  return await prisma.task.update({
    where: { id: taskId },
    data: {
      datetime,
      customer,
      arrived,
      payment,
      note,
      employee: { connect: { id: employeeId } },
    },
  });
}

export async function deleteTask(taskId: string) {
  try {
    await prisma.task.delete({
      where: { id: taskId },
    });
    return { success: true, message: "Цаг амжилттай устгагдлаа" };
  } catch (error) {
    console.error("Цаг устгах үед алдаа:", error);
    throw new Error("Цаг устгаж чадсангүй");
  }
}

export async function getAllTasksForSearch(
  currentPage: number,
  itemsPerPage: number,
  searchTerm?: string,
  startDate?: string,
  endDate?: string
) {
  try {
    const tasks = await searchTasksByCustomer(
      searchTerm || "",
      startDate,
      endDate
    );
    const start = (currentPage - 1) * itemsPerPage;
    const paginated = tasks.slice(start, start + itemsPerPage);

    return {
      tasks: paginated,
      totalPages: Math.ceil(tasks.length / itemsPerPage),
    };
  } catch (error) {
    console.error("searchTasksByCustomer алдаа:", error);
    throw error;
  }
}

export async function searchTasksByCustomer(
  customer: string,
  startDate?: string,
  endDate?: string
): Promise<Task[]> {
  try {
    const where: Prisma.TaskWhereInput = {
      customer: {
        contains: customer,
        mode: "insensitive",
      },
    };

    if (startDate && endDate) {
      where.datetime = {
        gte: new Date(`${startDate}T00:00:00Z`),
        lte: new Date(`${endDate}T23:59:59.999Z`),
      };
    }

    return await prisma.task.findMany({ where });
  } catch (error) {
    console.error("Хайлт хийхэд алдаа:", error);
    throw new Error("Үйлчлүүлэгчээр хайхад алдаа гарлаа");
  }
}
