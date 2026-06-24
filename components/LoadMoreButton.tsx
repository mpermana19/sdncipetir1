'use client';

interface LoadMoreButtonProps {
  remainingCount: number;
}

export default function LoadMoreButton({ remainingCount }: LoadMoreButtonProps) {
  const handleClick = () => {
    alert("Fitur ini akan aktif setelah terhubung ke database!");
  };

  return (
    <button
      onClick={handleClick}
      className="font-poppins bg-[#F59E0B] hover:bg-[#d97706] text-[#0F172A] font-bold px-6 md:px-8 py-3 rounded-xl transition-all duration-300 hover:scale-105 shadow-lg shadow-[#F59E0B]/20 text-sm md:text-base"
    >
      🔄 Muat Lebih Banyak ({remainingCount} guru lagi)
    </button>
  );
}