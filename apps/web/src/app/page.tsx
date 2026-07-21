import { PRODUCT_DEFAULTS } from "@fittrack/shared";

export default function Home() {
  return (
    <div className="flex min-h-full flex-1 items-center justify-center bg-[#f5f7f2] px-6 py-16">
      <main className="w-full max-w-3xl rounded-[2rem] border border-[#dce4d6] bg-white p-8 shadow-sm sm:p-14">
        <p className="text-sm font-bold tracking-[0.18em] text-[#287a4b]">FITTRACK VN</p>
        <h1 className="mt-5 max-w-2xl text-4xl font-extrabold leading-tight text-[#17231b] sm:text-6xl">
          Ăn rõ ràng. Tập có kế hoạch.
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-8 text-[#58645c]">
          Theo dõi dinh dưỡng và buổi tập bằng tiếng Việt, với dữ liệu có nguồn và đề
          xuất luôn giải thích được.
        </p>
        <div className="mt-10 rounded-2xl bg-[#eef6ef] p-6 text-[#2d4735]">
          <p className="font-bold">Nền tảng kỹ thuật đã sẵn sàng</p>
          <p className="mt-2 leading-7">
            Mặc định {PRODUCT_DEFAULTS.weightUnit}, {PRODUCT_DEFAULTS.timezone}. API health:
            <code className="ml-2 rounded bg-white px-2 py-1 text-sm">/api/health</code>
          </p>
        </div>
        <a className="mt-6 inline-flex rounded-xl border border-[#287a4b] px-5 py-3 font-bold text-[#287a4b]" href="/admin/exercise-requests">
          Mở hàng chờ đề xuất bài tập
        </a>
      </main>
    </div>
  );
}
