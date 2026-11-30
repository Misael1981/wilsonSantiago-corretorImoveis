"use server"

import { db } from "@/lib/prisma"
import { Prisma } from "@/generated/prisma"
import { revalidatePath } from "next/cache"

export async function deleteUser(userId: string) {
  try {
    await db.user.delete({
      where: { id: userId },
    })

    revalidatePath("/admin/usuarios")

    return { success: true }
  } catch (error) {
    console.error("Erro ao deletar usuário:", error)

    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2003") {
        return {
          success: false,
          message:
            "Este usuário ainda possui registros vinculados (imóveis, artigos ou contatos) que impedem a exclusão.",
        }
      }

      if (error.code === "P2025") {
        return {
          success: false,
          message: "Usuário não encontrado.",
        }
      }
    }

    return {
      success: false,
      message: "Erro ao deletar usuário.",
    }
  }
}
