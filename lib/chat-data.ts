export type ModelId = "omni" | "reasoner" | "creative" | "coder";
export type WorkspaceMode = "chat" | "image" | "video" | "coding";

export interface AIModel {
  id: ModelId;
  name: string;
  shortName: string;
  badge: string;
  description: string;
  accentGradient: string;
  thinkingByDefault?: boolean;
}

export interface Attachment {
  id: string;
  name: string;
  type: "image" | "code" | "document";
  size: string;
}

export interface MediaPreview {
  kind: "image" | "video";
  title: string;
  prompt: string;
  aspectRatio: string;
  styleTag: string;
  duration?: string;
  gradient: string;
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  modelId?: ModelId;
  providerName?: string;
  thinkingSteps?: string[];
  thinkingDuration?: number;
  attachments?: Attachment[];
  feedback?: "like" | "dislike" | null;
  usedWebSearch?: boolean;
  mediaPreview?: MediaPreview;
}

export interface Conversation {
  id: string;
  title: string;
  mode: WorkspaceMode;
  group: "Hari Ini" | "Kemarin" | "7 Hari Terakhir";
  updatedAt: string;
  modelId: ModelId;
  messages: Message[];
}

export interface PromptSuggestion {
  id: string;
  title: string;
  subtitle: string;
  prompt: string;
  category: "coding" | "creative" | "analysis" | "concept";
  accent: string;
}

export interface WorkspaceModeConfig {
  id: WorkspaceMode;
  label: string;
  badge?: string;
  greeting: string;
  description: string;
  placeholder: string;
  defaultModel: ModelId;
  accentClass: string;
}

export const WORKSPACE_MODES: WorkspaceModeConfig[] = [
  {
    id: "chat",
    label: "Chat",
    greeting: "Halo, ada yang bisa dibantu?",
    description:
      "Mulai diskusi seputar ide, penulisan kreatif, strategi produk, atau riset cepat.",
    placeholder: "Tanyakan apa saja ke AI Chat...",
    defaultModel: "omni",
    accentClass: "text-indigo-400 bg-indigo-500/15",
  },
  {
    id: "image",
    label: "Image",
    badge: "Studio",
    greeting: "Buat visual AI beresolusi tinggi",
    description:
      "Deskripsikan ilustrasi, UI mockup, foto produk, atau konsep seni dengan detail gaya dan pencahayaan.",
    placeholder: "Deskripsikan gambar yang ingin dibuat (gaya, pencahayaan, rasio)...",
    defaultModel: "creative",
    accentClass: "text-fuchsia-400 bg-fuchsia-500/15",
  },
  {
    id: "video",
    label: "Video",
    badge: "Motion",
    greeting: "Sutradarai video AI sinematik",
    description:
      "Ubah prompt teks menjadi adegan gerak, animasi produk, atau storyboard video pendek.",
    placeholder: "Deskripsikan adegan video, gerakan kamera, dan durasi...",
    defaultModel: "creative",
    accentClass: "text-cyan-400 bg-cyan-500/15",
  },
  {
    id: "coding",
    label: "Coding",
    badge: "Dev",
    greeting: "Bangun & debug kode lebih cepat",
    description:
      "Arsitektur sistem, komponen Next.js & Tailwind, optimasi performa, hingga code review mendalam.",
    placeholder: "Tulis fitur, bug, atau kode yang ingin dibantu...",
    defaultModel: "coder",
    accentClass: "text-emerald-400 bg-emerald-500/15",
  },
];

export const AI_MODELS: AIModel[] = [
  {
    id: "omni",
    name: "AI Chat Omni",
    shortName: "Omni",
    badge: "Cepat & Cerdas",
    description: "Model serbaguna untuk percakapan harian, riset, dan multimodal.",
    accentGradient: "from-indigo-500 via-violet-500 to-cyan-400",
  },
  {
    id: "reasoner",
    name: "AI Chat Pro Reasoner",
    shortName: "Reasoner",
    badge: "Deep Think",
    description: "Penalaran bertahap mendalam untuk logika kompleks, matematika, dan strategi.",
    accentGradient: "from-amber-400 via-orange-500 to-rose-500",
    thinkingByDefault: true,
  },
  {
    id: "coder",
    name: "AI Chat Coder",
    shortName: "Coder",
    badge: "Arsitektur",
    description: "Dioptimalkan untuk TypeScript, Next.js, Tailwind, debugging, dan sistem desain.",
    accentGradient: "from-emerald-400 via-teal-500 to-cyan-500",
  },
  {
    id: "creative",
    name: "AI Chat Creative",
    shortName: "Creative",
    badge: "Penulisan & Media",
    description: "Gaya bahasa ekspresif, arahan visual gambar/video, dan brainstorming ide.",
    accentGradient: "from-fuchsia-500 via-pink-500 to-indigo-400",
  },
];

export const SUGGESTIONS_BY_MODE: Record<WorkspaceMode, PromptSuggestion[]> = {
  chat: [
    {
      id: "chat-1",
      title: "Rancang Strategi Produk AI",
      subtitle: "Susun roadmap MVP 30 hari untuk aplikasi SaaS asisten AI",
      prompt:
        "Bantu saya merancang strategi dan roadmap peluncuran MVP 30 hari untuk produk SaaS berbasis AI assistant.",
      category: "analysis",
      accent: "text-amber-400 bg-amber-500/10 border-amber-500/20",
    },
    {
      id: "chat-2",
      title: "Tulis Copywriting Landing Page",
      subtitle: "Headline persuasif dan microcopy yang ramah pengguna",
      prompt:
        "Buatkan variasi headline dan subheadline yang menarik untuk website asisten AI bernama AI Chat.",
      category: "creative",
      accent: "text-fuchsia-400 bg-fuchsia-500/10 border-fuchsia-500/20",
    },
    {
      id: "chat-3",
      title: "Jelaskan Konsep LLM & Attention",
      subtitle: "Analogi sederhana bagaimana model bahasa memahami konteks",
      prompt:
        "Jelaskan cara kerja Transformer dan Self-Attention pada model AI seperti Gemini atau Claude menggunakan analogi yang mudah dipahami.",
      category: "concept",
      accent: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
    },
    {
      id: "chat-4",
      title: "Bangun Komponen React + Tailwind",
      subtitle: "Buat card interaktif dengan glassmorphism & animasi halus",
      prompt:
        "Buatkan contoh komponen kartu fitur modern menggunakan React dan Tailwind CSS dengan efek hover transisi dan dark mode.",
      category: "coding",
      accent: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    },
  ],
  image: [
    {
      id: "img-1",
      title: "Futuristic Workspace 3D",
      subtitle: "Meja setup minimalis dengan pencahayaan neon indigo & cyan",
      prompt:
        "Buat gambar meja kerja developer futuristik 3D isometric dengan pencahayaan neon indigo dan cyan, ultra detail, 16:9.",
      category: "creative",
      accent: "text-fuchsia-400 bg-fuchsia-500/10 border-fuchsia-500/20",
    },
    {
      id: "img-2",
      title: "Ikon Maskot AI Chat",
      subtitle: "Orb kaca bercahaya gaya modern glassmorphism",
      prompt:
        "Desain logo 3D glassmorphism berbentuk kristal orb bercahaya gradasi ungu dan biru untuk aplikasi AI Chat.",
      category: "concept",
      accent: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
    },
    {
      id: "img-3",
      title: "Foto Produk Minimalis",
      subtitle: "Headphone studio di atas batu basalt dengan rim light",
      prompt:
        "Foto produk studio komersial headphone nirkabel matte black di atas batu basalt dengan pencahayaan dramatis.",
      category: "analysis",
      accent: "text-amber-400 bg-amber-500/10 border-amber-500/20",
    },
    {
      id: "img-4",
      title: "Ilustrasi Kota Cyber Nusantara",
      subtitle: "Arsitektur hijau futuristik saat senja keemasan",
      prompt:
        "Ilustrasi konsep kota futuristik hijau dengan arsitektur tropis modern saat matahari terbenam keemasan.",
      category: "creative",
      accent: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
    },
  ],
  video: [
    {
      id: "vid-1",
      title: "Intro Brand AI Chat 5 Detik",
      subtitle: "Partikel cahaya menyatu membentuk logo di ruang gelap",
      prompt:
        "Buat konsep video intro 5 detik: partikel cahaya indigo dan cyan berputar halus menyatu menjadi logo AI Chat.",
      category: "creative",
      accent: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
    },
    {
      id: "vid-2",
      title: "Motion UI Showcase",
      subtitle: "Kamera dolly perlahan di atas mockup dashboard SaaS",
      prompt:
        "Video animasi UI showcase dashboard web modern dengan gerakan kamera dolly sinematik dan kedalaman ruang tipis.",
      category: "coding",
      accent: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
    },
    {
      id: "vid-3",
      title: "B-Roll Alam Sinematik",
      subtitle: "Drone terbang pelan di atas pegunungan berkabut pagi",
      prompt:
        "Video sinematik drone bergerak lambat menembus kabut pagi di puncak pegunungan tropis dengan sinar matahari hangat.",
      category: "concept",
      accent: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    },
    {
      id: "vid-4",
      title: "Teaser Produk 3D",
      subtitle: "Rotasi halus objek metalik dengan pantulan studio",
      prompt:
        "Buat video teaser produk 8 detik dengan rotasi 360 derajat yang mulus dan pencahayaan studio kontras tinggi.",
      category: "analysis",
      accent: "text-amber-400 bg-amber-500/10 border-amber-500/20",
    },
  ],
  coding: [
    {
      id: "code-1",
      title: "Komponen Kartu Tailwind v4",
      subtitle: "Glassmorphism card dengan transisi hover dan dark mode",
      prompt:
        "Buatkan komponen React + Tailwind CSS kartu fitur modern dengan efek glassmorphism, transisi hover, dan dark mode.",
      category: "coding",
      accent: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    },
    {
      id: "code-2",
      title: "Custom Hook Debounce TS",
      subtitle: "Type-safe React hook untuk pencarian real-time",
      prompt:
        "Buatkan custom hook useDebounce di TypeScript untuk React lengkap dengan contoh penggunaannya pada input pencarian.",
      category: "coding",
      accent: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
    },
    {
      id: "code-3",
      title: "Streaming API Next.js",
      subtitle: "Route Handler dengan ReadableStream untuk chat AI",
      prompt:
        "Berikan contoh Route Handler Next.js App Router yang mengembalikan streaming response menggunakan ReadableStream.",
      category: "analysis",
      accent: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
    },
    {
      id: "code-4",
      title: "Optimasi Skeleton & CLS",
      subtitle: "Teknik shimmer loading tanpa layout shift",
      prompt:
        "Bagaimana cara membuat animasi shimmer skeleton yang mulus di Tailwind CSS v4 tanpa menyebabkan Cumulative Layout Shift?",
      category: "concept",
      accent: "text-amber-400 bg-amber-500/10 border-amber-500/20",
    },
  ],
};

export const INITIAL_CONVERSATIONS: Conversation[] = [
  {
    id: "conv-1",
    title: "Arsitektur UI Next.js & Tailwind v4",
    mode: "coding",
    group: "Hari Ini",
    updatedAt: "10 menit lalu",
    modelId: "coder",
    messages: [
      {
        id: "m-101",
        role: "user",
        content:
          "Bagaimana cara membuat animasi shimmer skeleton yang mulus di Tailwind CSS v4?",
        timestamp: "15:12",
      },
      {
        id: "m-102",
        role: "assistant",
        modelId: "coder",
        timestamp: "15:12",
        thinkingDuration: 1.4,
        thinkingSteps: [
          "Menganalisis kebutuhan animasi skeleton non-blocking di CSS.",
          "Menyiapkan gradien diagonal 110deg dengan background-size 200%.",
          "Menyusun contoh kode yang kompatibel dengan Tailwind CSS v4.",
        ],
        content: `Untuk membuat efek **shimmer skeleton** yang terlihat premium seperti di aplikasi modern, gunakan gradien linear diagonal dengan animasi \`background-position\` alih-alih sekadar \`animate-pulse\`.

### 1. Tambahkan Keyframe di \`globals.css\`

\`\`\`css
@keyframes shimmerSweep {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}

.skeleton-shimmer {
  background: linear-gradient(110deg, #171c29 20%, #232a3d 38%, #171c29 56%);
  background-size: 200% 100%;
  animation: shimmerSweep 1.6s cubic-bezier(0.4, 0, 0.2, 1) infinite;
}
\`\`\`

### 2. Terapkan pada Struktur Layout
- **Cocokkan bentuk asli**: Gunakan \`rounded-xl\` atau \`rounded-full\` sesuai elemen final.
- **Hindari layout shift (CLS)**: Pastikan tinggi dan lebar skeleton mendekati komponen aslinya.
- **Transisi keluar halus**: Berikan \`transition-opacity duration-500\` saat konten selesai dimuat.`,
      },
    ],
  },
  {
    id: "conv-2",
    title: "Ide Fitur Asisten AI Modern",
    mode: "chat",
    group: "Kemarin",
    updatedAt: "Kemarin",
    modelId: "omni",
    messages: [
      {
        id: "m-201",
        role: "user",
        content:
          "Fitur UI apa yang membuat chat AI terasa lebih nyaman dibanding chat biasa?",
        timestamp: "Kemarin",
      },
      {
        id: "m-202",
        role: "assistant",
        modelId: "omni",
        timestamp: "Kemarin",
        content: `Pengalaman pengguna (UX) pada asisten AI modern sangat bergantung pada **kejelasan feedback visual** dan **ritme membaca**:

1. **Streaming Token yang Halus** — Teks muncul progresif sehingga pengguna langsung membaca tanpa menunggu respons selesai seluruhnya.
2. **Indikator Reasoning (Proses Berpikir)** — Panel ringkas yang dapat dibuka-tutup agar pengguna tahu model sedang menganalisis pertanyaan kompleks.
3. **Blok Kode Interaktif** — Dilengkapi badge bahasa pemrograman dan tombol *Copy* satu klik.
4. **Composer Cerdas** — Mendukung *Shift+Enter* untuk baris baru, pratinjau lampiran, serta tombol *Stop Generating* saat dibutuhkan.`,
      },
    ],
  },
  {
    id: "conv-3",
    title: "Ringkasan Riset UX Conversational",
    mode: "chat",
    group: "7 Hari Terakhir",
    updatedAt: "3 hari lalu",
    modelId: "reasoner",
    messages: [
      {
        id: "m-301",
        role: "user",
        content: "Apa rasio kontras terbaik untuk dark mode pada aplikasi baca panjang?",
        timestamp: "3 hari lalu",
      },
      {
        id: "m-302",
        role: "assistant",
        modelId: "reasoner",
        timestamp: "3 hari lalu",
        thinkingDuration: 2.1,
        thinkingSteps: [
          "Membandingkan latar hitam murni (#000000) vs slate gelap (#090b10).",
          "Mengevaluasi kelelahan mata (halation) pada teks putih murni.",
        ],
        content: `Untuk sesi membaca dan coding yang panjang, hindari kontras ekstrem **#FFFFFF di atas #000000** karena dapat memicu efek *halation* (teks tampak berpendar).

### Rekomendasi Palet Dark Mode Nyaman
- **Latar Utama**: \`#090b10\` hingga \`#0f1219\` (abu-abu kebiruan sangat gelap)
- **Permukaan Kartu / Sidebar**: \`#131722\` dengan border tipis \`rgba(255,255,255,0.07)\`
- **Teks Utama**: \`#f1f5f9\` (off-white lembut, bukan putih murni)
- **Teks Sekunder**: \`#94a3b8\` untuk metadata dan label`,
      },
    ],
  },
];

export interface GeneratedReply {
  content: string;
  thinkingSteps?: string[];
  thinkingDuration?: number;
  mediaPreview?: MediaPreview;
}

let uniqueSeq = 0;
export function createUniqueId(prefix: string): string {
  uniqueSeq += 1;
  return `${prefix}-${uniqueSeq}`;
}

export function generateMockAIResponse(
  prompt: string,
  modelId: ModelId,
  options: { deepThink?: boolean; webSearch?: boolean; mode?: WorkspaceMode } = {}
): GeneratedReply {
  const lower = prompt.toLowerCase();
  const mode = options.mode || "chat";
  const useThinking =
    modelId === "reasoner" ||
    options.deepThink ||
    lower.includes("jelaskan") ||
    lower.includes("strategi");

  const searchPrefix = options.webSearch
    ? `> 🔍 *Menyertakan sintesis konteks pencarian web terkini untuk pertanyaan Anda.*\n\n`
    : "";

  if (mode === "image") {
    return {
      thinkingDuration: 1.5,
      thinkingSteps: [
        "Mengurai komposisi visual, pencahayaan, dan gaya artistik dari prompt.",
        "Menyesuaikan rasio aspek dan kedalaman warna beresolusi tinggi.",
      ],
      mediaPreview: {
        kind: "image",
        title: "Hasil Render Visual AI Chat Studio",
        prompt,
        aspectRatio: "16:9 • 2048×1152",
        styleTag: "Photorealistic • Studio Lighting",
        gradient: "from-fuchsia-600/40 via-indigo-600/35 to-cyan-500/40",
      },
      content: `${searchPrefix}Gambar konsep Anda telah selesai dirender di **AI Chat Image Studio** berdasarkan prompt di atas.

### Detail Komposisi
- **Pencahayaan**: Kontras seimbang dengan *rim light* lembut untuk menonjolkan kedalaman objek.
- **Palet Warna**: Harmoni aksen indigo, magenta, dan cyan agar tampak modern serta tajam di layar OLED.

Ingin saya buat ulang dengan rasio \`1:1\` atau ubah ke gaya *3D Clay* / *Anime*?`,
    };
  }

  if (mode === "video") {
    return {
      thinkingDuration: 2.1,
      thinkingSteps: [
        "Merancang keyframe awal, transisi gerak kamera, dan konsistensi objek.",
        "Mensimulasikan interpolasi 60fps untuk alur adegan sinematik.",
      ],
      mediaPreview: {
        kind: "video",
        title: "Pratinjau Klip AI Chat Motion",
        prompt,
        aspectRatio: "16:9 • 1080p",
        styleTag: "Smooth Dolly • 60fps",
        duration: "00:06",
        gradient: "from-cyan-500/40 via-blue-600/35 to-violet-600/40",
      },
      content: `${searchPrefix}Klip video berdurasi **6 detik** telah disiapkan di **AI Chat Video Motion** sesuai arahan adegan Anda.

### Catatan Penyutradaraan
- **Gerakan Kamera**: *Slow dolly-in* halus pada detik 0:00–0:04 lalu stabil pada titik fokus utama.
- **Pencahayaan & Atmosfer**: Partikel halus dan gradasi sinematik menjaga transisi tetap mulus tanpa flicker.

Anda dapat menekan tombol putar pada pratinjau di atas atau meminta perpanjangan durasi menjadi 10 detik.`,
    };
  }

  if (
    mode === "coding" ||
    lower.includes("kode") ||
    lower.includes("code") ||
    lower.includes("react") ||
    lower.includes("tailwind") ||
    lower.includes("komponen") ||
    lower.includes("css") ||
    lower.includes("next") ||
    lower.includes("debounce") ||
    modelId === "coder"
  ) {
    return {
      thinkingDuration: useThinking ? 1.8 : undefined,
      thinkingSteps: useThinking
        ? [
            "Mengidentifikasi kebutuhan struktur komponen UI atau utilitas TypeScript.",
            "Memilih utilitas Tailwind CSS yang responsif untuk dark & light mode.",
            "Menambahkan transisi mikro (micro-interactions) dan tipe data aman.",
          ]
        : undefined,
      content: `${searchPrefix}Berikut implementasi komponen **FeatureCard** modern berbasis React dan Tailwind CSS dengan efek *glassmorphism*, border adaptif, serta transisi hover yang halus:

\`\`\`tsx
interface FeatureCardProps {
  title: string;
  description: string;
  badge?: string;
}

export function FeatureCard({ title, description, badge }: FeatureCardProps) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-slate-900/70 p-6 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-indigo-400/40 hover:shadow-xl hover:shadow-indigo-500/10">
      <div className="mb-3 flex items-center justify-between">
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400 transition-transform duration-300 group-hover:scale-110">
          ✦
        </span>
        {badge && (
          <span className="rounded-full bg-indigo-500/10 px-2.5 py-0.5 text-xs font-medium text-indigo-300">
            {badge}
          </span>
        )}
      </div>
      <h3 className="text-base font-semibold text-slate-100">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{description}</p>
    </div>
  );
}
\`\`\`

### Poin Desain Penting
- **Micro-interaction**: \`hover:-translate-y-1\` dipadukan dengan \`duration-300\` memberi umpan balik taktil tanpa terasa berlebihan.
- **Hierarki visual**: Badge kontras rendah menjaga fokus tetap pada judul dan deskripsi.

Ingin saya buatkan unit test atau versi animasi *staggered list*?`,
    };
  }

  if (
    lower.includes("strategi") ||
    lower.includes("roadmap") ||
    lower.includes("bisnis") ||
    lower.includes("produk") ||
    lower.includes("saas")
  ) {
    return {
      thinkingDuration: useThinking ? 2.4 : undefined,
      thinkingSteps: useThinking
        ? [
            "Memecah peluncuran MVP 30 hari menjadi 4 fase mingguan.",
            "Memprioritaskan validasi pengguna awal sebelum optimasi skala.",
            "Menentukan metrik keberhasilan inti untuk produk asisten AI.",
          ]
        : undefined,
      content: `${searchPrefix}Berikut rancangan **Roadmap MVP 30 Hari** yang terstruktur untuk meluncurkan produk AI Assistant Anda secara cepat dan terukur:

### Minggu 1 — Fondasi & Pengalaman Inti
- Definisikan *use case* paling spesifik (misalnya riset dokumen, bantuan coding, atau ringkasan rapat).
- Bangun antarmuka percakapan cepat dengan **loading skeleton**, *streaming response*, dan riwayat sesi.

### Minggu 2 — Kualitas Jawaban & Konteks
- Terapkan *system prompt* yang konsisten dan format output terstruktur (Markdown + blok kode).
- Tambahkan fitur **Mode Penalaran** dan unggah lampiran agar interaksi terasa jauh lebih kontekstual.

### Minggu 3 — Beta Tertutup & Telemetri
- Undang 20–50 pengguna awal untuk menguji alur harian.
- Ukur metrik *Time-to-First-Token*, tingkat *Regenerate*, dan feedback 👍/👎 pada setiap jawaban.

### Minggu 4 — Poles & Peluncuran Publik
- Optimalkan responsivitas mobile, shortcut keyboard (\`Ctrl+K\`), dan halaman onboarding singkat.
- Siapkan paket **Gratis vs Pro** yang jelas batas penggunaannya.

Apakah Anda ingin saya merinci rencana akuisisi pengguna untuk minggu ke-4?`,
    };
  }

  if (
    lower.includes("copywriting") ||
    lower.includes("headline") ||
    lower.includes("tulis") ||
    lower.includes("artikel") ||
    modelId === "creative"
  ) {
    return {
      thinkingDuration: useThinking ? 1.5 : undefined,
      thinkingSteps: useThinking
        ? [
            "Menentukan proposisi nilai utama: kecepatan, kejelasan, dan kolaborasi.",
            "Menyusun 3 nada komunikasi berbeda: Visioner, Praktis, dan Minimalis.",
          ]
        : undefined,
      content: `${searchPrefix}Berikut beberapa variasi **headline & subheadline** yang dirancang khusus untuk identitas **AI Chat**:

### 1. Gaya Visioner & Elegan
> **Berpikir Lebih Cepat. Berkarya Tanpa Batas.**
> *AI Chat membantu Anda mengubah ide mentah menjadi kode, tulisan, dan keputusan strategis dalam hitungan detik.*

### 2. Gaya Praktis & Berorientasi Hasil
> **Satu Asisten AI untuk Riset, Kode, dan Kreativitas Anda.**
> *Dirancang dengan antarmuka bersih dan respons real-time agar Anda tetap fokus pada hal yang paling penting.*

### 3. Gaya Minimalis Modern
> **Tanya Apa Saja. Selesaikan Lebih Banyak.**
> *Teman diskusi cerdas yang selalu siap kapan pun inspirasi datang.*

Kalau Anda punya target audiens tertentu (developer, pelajar, atau tim bisnis), saya bisa menyesuaikan nadanya lebih spesifik lagi!`,
    };
  }

  if (
    lower.includes("transformer") ||
    lower.includes("attention") ||
    lower.includes("llm") ||
    lower.includes("jelaskan") ||
    lower.includes("cara kerja")
  ) {
    return {
      thinkingDuration: useThinking ? 2.0 : undefined,
      thinkingSteps: useThinking
        ? [
            "Mencari analogi sehari-hari yang akurat untuk mekanisme Self-Attention.",
            "Menyusun penjelasan bertahap dari tokenisasi hingga prediksi kata berikutnya.",
          ]
        : undefined,
      content: `${searchPrefix}Bayangkan Anda sedang membaca sebuah novel misteri yang tebal. Saat menemukan kata *"kunci itu"*, otak Anda otomatis menoleh ke bab sebelumnya untuk mengingat kunci apa yang dimaksud. Itulah inti dari mekanisme **Self-Attention** pada arsitektur *Transformer*.

### 3 Tahap Utama Cara Kerja AI Modern

1. **Tokenisasi (Memecah Kalimat)**
   Kalimat Anda dipecah menjadi potongan kecil bernama *token* (kata atau suku kata) lalu diubah menjadi angka vektor yang merepresentasikan makna.
2. **Self-Attention (Menghubungkan Konteks)**
   Setiap kata saling "melirik" kata lain dalam kalimat untuk menilai seberapa kuat hubungannya—misalnya kata *"bank"* akan terhubung ke *"sungai"* atau *"rekening"* tergantung konteks di sekitarnya.
3. **Generasi Bertahap (Prediksi Token Berikutnya)**
   Berdasarkan pemahaman konteks tersebut, model memprediksi kata demi kata secara berurutan dengan sangat cepat sehingga muncul sebagai respons *streaming* di layar Anda.

Mau saya buatkan diagram alur sederhananya atau contoh perbandingan dengan model generasi sebelumnya?`,
    };
  }

  return {
    thinkingDuration: useThinking ? 1.6 : undefined,
    thinkingSteps: useThinking
      ? [
          `Memahami maksud pertanyaan: "${prompt.slice(0, 60)}${prompt.length > 60 ? "..." : ""}"`,
          "Menyusun struktur jawaban yang ringkas, jelas, dan mudah ditindaklanjuti.",
        ]
      : undefined,
    content: `${searchPrefix}Saya siap membantu Anda! Berikut ringkasan respons untuk permintaan **${prompt.slice(0, 80)}${prompt.length > 80 ? "..." : ""}**:

### Pendekatan yang Disarankan
- **Kejelasan Tujuan**: Tentukan hasil akhir yang ingin dicapai agar langkah eksekusi lebih terarah.
- **Iterasi Cepat**: Mulai dari draf atau prototipe ringkas, lalu perbaiki detailnya secara bertahap.
- **Pilih Mode Sidebar**: Anda dapat beralih antar menu **Chat**, **Image**, **Video**, dan **Coding** di sidebar kiri sesuai kebutuhan.

Jika Anda ingin membahas topik ini lebih mendalam—misalnya meminta contoh kode, kerangka kerja, atau draf lengkap—tuliskan detail tambahannya di bawah.`,
  };
}
