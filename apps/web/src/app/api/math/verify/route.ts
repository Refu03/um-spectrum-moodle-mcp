import { derivative, evaluate, simplify } from "mathjs";
import { NextResponse } from "next/server";
import { z } from "zod";

const MathVerifySchema = z.object({
  operation: z.enum(["evaluate", "simplify", "derivative"]),
  expression: z.string().trim().min(1).max(300),
  variable: z.string().trim().min(1).max(10).default("x"),
});

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = MathVerifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.message }, { status: 400 });
  }

  const { operation, expression, variable } = parsed.data;

  try {
    let result: string;
    if (operation === "evaluate") {
      const val = evaluate(expression);
      result = String(val);
    } else if (operation === "simplify") {
      result = simplify(expression).toString();
    } else {
      result = derivative(expression, variable).toString();
    }

    return NextResponse.json({
      ok: true,
      operation,
      expression,
      result,
      disclaimer:
        "Computational verification via mathjs only. This checks algebraic/numerical results and is NOT a substitute for a formal mathematical proof.",
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Could not parse mathematical expression",
      },
      { status: 400 }
    );
  }
}
