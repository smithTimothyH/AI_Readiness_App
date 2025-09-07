import { PrismaClient } from "@prisma/client";
import fs from "fs";

const prisma = new PrismaClient();

async function main() {
  const items = JSON.parse(fs.readFileSync("seed/checklist.json", "utf8"));
  const standards = JSON.parse(fs.readFileSync("seed/standards.json", "utf8"));
  const maps = JSON.parse(fs.readFileSync("seed/mappings.json", "utf8"));

  const stdIndex = {};
  for (const s of standards) {
    const up = await prisma.standardRef.upsert({
      where: { framework_ref: { framework: s.framework, ref: s.ref } },
      update: { title: s.title ?? null },
      create: s
    });
    stdIndex[`${s.framework}:${s.ref}`] = up.id;
  }

  const itemIndex = {};
  for (const it of items) {
    const up = await prisma.checklistItem.upsert({
      where: { code: it.code },
      update: { description: it.description, sources: it.sources },
      create: it
    });
    itemIndex[it.code] = up.id;
  }

  for (const m of maps) {
    const itemId = itemIndex[m.itemCode];
    for (const r of m.refs) {
      const stdId = stdIndex[`${r.framework}:${r.ref}`];
      if (itemId && stdId) {
        await prisma.itemStandard.upsert({
          where: { itemId_standardId: { itemId, standardId: stdId } },
          update: {},
          create: { itemId, standardId: stdId }
        }).catch(()=>{});
      }
    }
  }

  console.log("Seed complete");
}

main().finally(()=>prisma.$disconnect());
