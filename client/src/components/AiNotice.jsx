// Label wajib di setiap hasil AI (README bagian 15: akurasi AI terbatas).
export default function AiNotice({ fallback = false }) {
  return (
    <p className="ai-notice">
      <span aria-hidden="true">✨</span>
      {fallback
        ? "AI sedang tidak tersedia, jadi ini jadwal perawatan standar. Sesuaikan dengan kondisi tanamanmu."
        : "Saran ini dihasilkan AI. Sesuaikan dengan kondisi tanamanmu."}
    </p>
  );
}
