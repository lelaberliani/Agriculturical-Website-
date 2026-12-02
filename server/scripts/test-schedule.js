// Tes scheduleBuilder tanpa database dan tanpa AI.
// Jalankan dari folder server:  npm run test:schedule

import { buildTasksFromJourney } from "../src/services/scheduleBuilder.js";
import { getFallbackJourney } from "../src/services/fallbackJourneys.js";

const journey = getFallbackJourney("Kangkung", "sayur");
const tasks = buildTasksFromJourney(journey, "2026-11-11");

console.log(`Care journey "${journey.plant_name}" menghasilkan ${tasks.length} tugas.\n`);
console.table(tasks.slice(0, 15));
console.log("... dan seterusnya. Tugas terakhir:", tasks.at(-1));
