// Tes cepat koneksi ke Gemini memakai prompt rekomendasi yang sama dengan website.
// Jalankan dari folder server:  npm run test:ai
// Setiap kali dijalankan memakai 1 request kuota harian.

import { askLLM } from "../src/services/llm/geminiClient.js";
import { buildRecommendPrompt } from "../src/services/llm/prompts.js";
import { validateRecommend } from "../src/services/llm/validators.js";

const contohProfil = {
  location: "Sukawati, Gianyar, Bali (dataran rendah)",
  land_type: "balkon",
  sunlight: "sebagian",
  free_time: "15_30_menit",
  experience_level: "belum_pernah",
  budget: "50rb_200rb",
};

const prompt = buildRecommendPrompt({
  profile: contohProfil,
  preferences: { goal: "konsumsi", patience: "ingin cepat panen", care_level: "minim" },
});

console.log("Menghubungi Gemini...");
const start = Date.now();

try {
  const { data, model } = await askLLM({ ...prompt, validate: validateRecommend });
  console.log(`\n✅ Berhasil dengan model ${model} dalam ${((Date.now() - start) / 1000).toFixed(1)} detik\n`);
  console.log(JSON.stringify(data, null, 2));
} catch (err) {
  console.error(`\n❌ Gagal: [${err.code}] ${err.message}`);
  process.exit(1);
}
