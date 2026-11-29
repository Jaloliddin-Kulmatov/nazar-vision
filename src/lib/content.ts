import type { LucideIcon } from "lucide-react";
import {
  ShoppingBag, Factory, ShieldCheck, Car, FileText, Warehouse, Wheat, Stethoscope,
  ScanLine, Users, ScanFace, PersonStanding, Hand, ScanText, ScanBarcode, Eraser,
  SearchCheck, Layers, Radar, Cpu, Tag, LifeBuoy, Gauge, Bot, Shirt,
  Siren, HardHat, Eye, MousePointerClick, Flame, Timer, ZoomIn, MessageSquareText,
  CarFront, FlameKindling, HeartPulse, TextSearch, Luggage, Boxes, IdCard, Grid2x2Check,
} from "lucide-react";

/** Public sample images (CORS-enabled) from the Transformers.js docs dataset on Hugging Face. */
const HF = "https://huggingface.co/datasets/Xenova/transformers.js-docs/resolve/main";
export const samples = {
  street: `${HF}/city-streets.jpg`,
  football: `${HF}/football-match.jpg`,
  portrait: `${HF}/portrait-of-woman.jpg`,
  manCar: `${HF}/young-man-standing-and-leaning-on-car.jpg`,
  invoice: `${HF}/invoice.png`,
  receipt: `${HF}/receipt.png`,
  bread: `${HF}/bread.png`,
  house: `${HF}/house.jpg`,
  cats: `${HF}/cats.jpg`,
  /** Uzbek cars and plates from Wikimedia Commons (CC BY-SA 4.0; credits in public/samples/CREDITS.md). */
  carGreen: "/samples/car-vaz2106.jpg",
  carRed: "/samples/car-vaz2102.jpg",
  plateClose: "/samples/plate-01.jpg",
} as const;

/** Sample clips served from /public/videos (free Pexels licence; sources in public/videos/CREDITS.md). */
export const videos = {
  conveyor: "/videos/conveyor.mp4",
  conveyorB: "/videos/conveyor-b.mp4",
  crowd: "/videos/crowd.mp4",
  warehouse: "/videos/warehouse.mp4",
  traffic: "/videos/traffic.mp4",
  workers: "/videos/workers.mp4",
  squat: "/videos/squat.mp4",
  hands: "/videos/hands.mp4",
  driver: "/videos/driver.mp4",
  tired: "/videos/tired.mp4",
  hardhat: "/videos/hardhat.mp4",
  fireField: "/videos/fire-field.mp4",
  fireSmoke: "/videos/fire-smoke.mp4",
  sunset: "/videos/sunset.mp4",
  personDown: "/videos/person-down.mp4",
  manLying: "/videos/man-lying.mp4",
  suitcasePlatform: "/videos/suitcase-platform.mp4",
  luggageFloor: "/videos/luggage-floor.mp4",
  luggageOwner: "/videos/luggage-owner.mp4",
} as const;

export const demoSlugs = [
  "object-detection",
  "safety-zone",
  "ppe-check",
  "people-counter",
  "face-anonymizer",
  "pose-estimation",
  "hand-gestures",
  "ocr",
  "barcode-scanner",
  "background-removal",
  "defect-check",
  "depth-estimation",
  "fatigue-monitor",
  "segment-anything",
  "movement-heatmap",
  "queue-dwell",
  "vehicle-speed",
  "image-enhance",
  "scene-describe",
  "plate-reader",
  "fire-smoke",
  "fall-detection",
  "video-search",
  "left-behind",
  "count-anything",
  "id-reader",
  "zone-occupancy",
] as const;
export type DemoSlug = (typeof demoSlugs)[number];

export type DemoMeta = {
  slug: DemoSlug;
  icon: LucideIcon;
  engine: string;
  model: string;
  size: string;
  webcam: boolean;
  /** Repos in the library this demo is built on (owner/name). */
  repos: string[];
  /** Licence of the model weights (all allow commercial use). */
  licence: string;
  /** What the demo is for, used to filter the Demo Lab. */
  group: DemoGroup;
  /** Cover image for cards: a still from one of its samples. */
  cover?: string;
};

export const demoGroups = ["safety", "counting", "quality", "understanding", "documents", "privacy"] as const;
export type DemoGroup = (typeof demoGroups)[number];

/** Still frame for a sample video in /public/videos (made at build time into /public/posters). */
export const posterFor = (videoUrl: string) => videoUrl.replace("/videos/", "/posters/").replace(/\.mp4$/, ".jpg");

/** Small hosted sample images that are light enough to use as thumbnails. */
const lightSamples = new Set<string>([samples.street, samples.football, samples.manCar, samples.invoice, samples.house]);
export const thumbFor = (url: string) =>
  url.endsWith(".mp4") ? posterFor(url) : lightSamples.has(url) || url.startsWith("/samples/") ? url : undefined;

export const demos: DemoMeta[] = [
  { slug: "object-detection", icon: ScanLine, engine: "MediaPipe · Transformers.js", model: "EfficientDet-Lite0 / RT-DETR R18 (COCO)", size: "7–22 MB", webcam: true, licence: "Apache-2.0", repos: ["google-ai-edge/mediapipe", "lyuwenyu/RT-DETR"], group: "counting", cover: "/posters/traffic.jpg" },
  { slug: "safety-zone", icon: Siren, engine: "MediaPipe", model: "EfficientDet-Lite0 + zone logic", size: "7 MB", webcam: true, licence: "Apache-2.0", repos: ["google-ai-edge/mediapipe", "roboflow/supervision"], group: "safety", cover: "/posters/warehouse.jpg" },
  { slug: "ppe-check", icon: HardHat, engine: "Transformers.js", model: "OWLv2 B/16 (open-vocabulary)", size: "163 MB", webcam: false, licence: "Apache-2.0", repos: ["huggingface/transformers.js", "google-research/scenic"], group: "safety", cover: "/posters/hardhat.jpg" },
  { slug: "people-counter", icon: Users, engine: "MediaPipe", model: "EfficientDet-Lite0 + line-crossing tracker", size: "7 MB", webcam: true, licence: "Apache-2.0", repos: ["google-ai-edge/mediapipe", "roboflow/supervision"], group: "counting", cover: "/posters/crowd.jpg" },
  { slug: "face-anonymizer", icon: ScanFace, engine: "MediaPipe", model: "BlazeFace short-range", size: "0.2 MB", webcam: true, licence: "Apache-2.0", repos: ["google-ai-edge/mediapipe"], group: "privacy", cover: "/posters/workers.jpg" },
  { slug: "pose-estimation", icon: PersonStanding, engine: "MediaPipe", model: "Pose Landmarker Lite", size: "6 MB", webcam: true, licence: "Apache-2.0", repos: ["google-ai-edge/mediapipe"], group: "safety", cover: "/posters/squat.jpg" },
  { slug: "hand-gestures", icon: Hand, engine: "MediaPipe", model: "Gesture Recognizer", size: "8 MB", webcam: true, licence: "Apache-2.0", repos: ["google-ai-edge/mediapipe"], group: "privacy", cover: "/posters/hands.jpg" },
  { slug: "ocr", icon: ScanText, engine: "Tesseract.js", model: "Tesseract LSTM (eng · uzb · rus)", size: "~10 MB", webcam: false, licence: "Apache-2.0", repos: ["naptha/tesseract.js", "tesseract-ocr/tesseract"], group: "documents", cover: samples.invoice },
  { slug: "barcode-scanner", icon: ScanBarcode, engine: "zxing-wasm", model: "ZXing-C++", size: "1 MB", webcam: true, licence: "Apache-2.0", repos: ["zxing-cpp/zxing-cpp"], group: "documents" },
  { slug: "background-removal", icon: Eraser, engine: "Transformers.js", model: "MODNet / BiRefNet-lite", size: "6–109 MB", webcam: false, licence: "Apache-2.0 / MIT", repos: ["huggingface/transformers.js", "ZhengPeng7/BiRefNet"], group: "quality", cover: samples.manCar },
  { slug: "defect-check", icon: SearchCheck, engine: "Transformers.js", model: "CLIP ViT-B/32 (zero-shot, MIT)", size: "153 MB", webcam: false, licence: "MIT", repos: ["huggingface/transformers.js", "openai/CLIP"], group: "quality", cover: "/posters/conveyor-b.jpg" },
  { slug: "depth-estimation", icon: Layers, engine: "Transformers.js", model: "Depth Anything V2 Small", size: "25 MB", webcam: false, licence: "Apache-2.0", repos: ["huggingface/transformers.js", "DepthAnything/Depth-Anything-V2"], group: "quality", cover: samples.house },
  { slug: "fatigue-monitor", icon: Eye, engine: "MediaPipe", model: "Face Landmarker + blendshapes", size: "4 MB", webcam: true, licence: "Apache-2.0", repos: ["google-ai-edge/mediapipe"], group: "safety", cover: "/posters/driver.jpg" },
  { slug: "segment-anything", icon: MousePointerClick, engine: "Transformers.js", model: "SlimSAM-77 (Segment Anything)", size: "14 MB", webcam: false, licence: "Apache-2.0", repos: ["huggingface/transformers.js", "facebookresearch/segment-anything"], group: "quality", cover: "/posters/conveyor.jpg" },
  { slug: "movement-heatmap", icon: Flame, engine: "MediaPipe", model: "EfficientDet-Lite0 + heatmap", size: "7 MB", webcam: true, licence: "Apache-2.0", repos: ["google-ai-edge/mediapipe", "roboflow/supervision"], group: "counting", cover: "/posters/crowd.jpg" },
  { slug: "queue-dwell", icon: Timer, engine: "MediaPipe", model: "EfficientDet-Lite0 + tracker", size: "7 MB", webcam: true, licence: "Apache-2.0", repos: ["google-ai-edge/mediapipe", "roboflow/supervision"], group: "counting", cover: "/posters/workers.jpg" },
  { slug: "vehicle-speed", icon: Gauge, engine: "MediaPipe", model: "EfficientDet-Lite0 + two-line speed trap", size: "7 MB", webcam: true, licence: "Apache-2.0", repos: ["google-ai-edge/mediapipe", "roboflow/supervision"], group: "counting", cover: "/posters/traffic.jpg" },
  { slug: "image-enhance", icon: ZoomIn, engine: "Transformers.js", model: "Swin2SR ×2 (Apache-2.0)", size: "21 MB", webcam: false, licence: "Apache-2.0", repos: ["huggingface/transformers.js", "mv-lab/swin2sr"], group: "quality", cover: "/posters/hardhat.jpg" },
  { slug: "scene-describe", icon: MessageSquareText, engine: "Transformers.js", model: "Florence-2 base (MIT)", size: "270 MB", webcam: false, licence: "MIT", repos: ["huggingface/transformers.js"], group: "understanding", cover: "/posters/warehouse.jpg" },
  { slug: "plate-reader", icon: CarFront, engine: "Transformers.js", model: "Florence-2 base + Uzbek plate rules", size: "270 MB", webcam: false, licence: "MIT", repos: ["huggingface/transformers.js", "PaddlePaddle/PaddleOCR"], group: "documents", cover: "/samples/car-vaz2106.jpg" },
  { slug: "fire-smoke", icon: FlameKindling, engine: "Transformers.js", model: "CLIP ViT-B/32 + multi-frame check", size: "153 MB", webcam: true, licence: "MIT", repos: ["huggingface/transformers.js", "openai/CLIP", "gaia-solutions-on-demand/DFireDataset"], group: "safety", cover: "/posters/fire-smoke.jpg" },
  { slug: "fall-detection", icon: HeartPulse, engine: "MediaPipe", model: "Pose Landmarker Lite + fall rules", size: "6 MB", webcam: true, licence: "Apache-2.0", repos: ["google-ai-edge/mediapipe", "taufeeque9/HumanFallDetection"], group: "safety", cover: "/posters/person-down.jpg" },
  { slug: "video-search", icon: TextSearch, engine: "Transformers.js", model: "CLIP ViT-B/32 (text-to-frame search)", size: "153 MB", webcam: false, licence: "MIT", repos: ["huggingface/transformers.js", "openai/CLIP", "NVIDIA-AI-Blueprints/video-search-and-summarization"], group: "understanding", cover: "/posters/traffic.jpg" },
  { slug: "left-behind", icon: Luggage, engine: "MediaPipe", model: "EfficientDet-Lite0 + tracker", size: "7 MB", webcam: true, licence: "Apache-2.0", repos: ["google-ai-edge/mediapipe", "roboflow/supervision"], group: "safety", cover: "/posters/luggage-floor.jpg" },
  { slug: "count-anything", icon: Boxes, engine: "Transformers.js", model: "OWLv2 B/16 (count by text)", size: "163 MB", webcam: false, licence: "Apache-2.0", repos: ["huggingface/transformers.js", "google-research/scenic"], group: "counting", cover: "/posters/warehouse.jpg" },
  { slug: "id-reader", icon: IdCard, engine: "Tesseract.js", model: "Tesseract LSTM + ICAO 9303 check digits", size: "10 MB", webcam: false, licence: "Apache-2.0", repos: ["naptha/tesseract.js", "tesseract-ocr/tesseract"], group: "documents" },
  { slug: "zone-occupancy", icon: Grid2x2Check, engine: "MediaPipe", model: "EfficientDet-Lite0 + zone timers", size: "7 MB", webcam: true, licence: "Apache-2.0", repos: ["google-ai-edge/mediapipe", "roboflow/supervision"], group: "counting", cover: "/posters/warehouse.jpg" },
];

export const getDemo = (slug: string) => demos.find((d) => d.slug === slug);

export const industryIds = [
  "manufacturing", "textile", "robotics", "logistics", "retail",
  "security", "traffic", "documents", "agriculture", "healthcare",
] as const;
export type IndustryId = (typeof industryIds)[number];

export const industries: { id: IndustryId; icon: LucideIcon; demos: DemoSlug[] }[] = [
  { id: "manufacturing", icon: Factory, demos: ["defect-check", "safety-zone", "ppe-check", "fire-smoke", "people-counter", "barcode-scanner"] },
  { id: "textile", icon: Shirt, demos: ["defect-check", "segment-anything", "ocr", "barcode-scanner"] },
  { id: "robotics", icon: Bot, demos: ["segment-anything", "depth-estimation", "object-detection", "pose-estimation", "hand-gestures"] },
  { id: "logistics", icon: Warehouse, demos: ["safety-zone", "fire-smoke", "plate-reader", "movement-heatmap", "barcode-scanner", "object-detection", "fatigue-monitor"] },
  { id: "retail", icon: ShoppingBag, demos: ["queue-dwell", "movement-heatmap", "people-counter", "video-search", "scene-describe", "face-anonymizer"] },
  { id: "security", icon: ShieldCheck, demos: ["left-behind", "video-search", "plate-reader", "safety-zone", "fire-smoke", "image-enhance", "face-anonymizer"] },
  { id: "traffic", icon: Car, demos: ["plate-reader", "vehicle-speed", "people-counter", "video-search", "fatigue-monitor", "image-enhance"] },
  { id: "documents", icon: FileText, demos: ["id-reader", "ocr", "scene-describe", "barcode-scanner"] },
  { id: "agriculture", icon: Wheat, demos: ["count-anything", "defect-check", "object-detection", "background-removal"] },
  { id: "healthcare", icon: Stethoscope, demos: ["fall-detection", "queue-dwell", "people-counter", "face-anonymizer", "ocr"] },
];

export const serviceIds = ["discovery", "models", "robotics", "labeling", "integration", "support"] as const;
export const serviceIcons: Record<(typeof serviceIds)[number], LucideIcon> = {
  discovery: Radar,
  models: Cpu,
  robotics: Bot,
  labeling: Tag,
  integration: Gauge,
  support: LifeBuoy,
};

/** Demos that show each service in action. */
export const serviceDemos: Record<(typeof serviceIds)[number], DemoSlug[]> = {
  discovery: ["defect-check", "object-detection"],
  models: ["ppe-check", "object-detection", "ocr"],
  robotics: ["segment-anything", "depth-estimation", "pose-estimation"],
  labeling: ["segment-anything", "background-removal"],
  integration: ["safety-zone", "fire-smoke", "people-counter", "fatigue-monitor"],
  support: [],
};

/** Concrete use cases. Copy lives in messages under useCases.items.<id>. Effort: 1 quick win, 2 standard, 3 advanced. */
export type UseCase = {
  id: string;
  industry: IndustryId;
  demo?: DemoSlug;
  /** Sample in that demo that shows this use case; "Open the example" starts it straight away. */
  sample?: string;
  effort: 1 | 2 | 3;
};
export const useCases: UseCase[] = [
  { id: "assembly", industry: "manufacturing", demo: "object-detection", sample: "warehouseVideo", effort: 2 },
  { id: "surface", industry: "manufacturing", demo: "defect-check", sample: "manCar", effort: 3 },
  { id: "fillLevel", industry: "manufacturing", demo: "segment-anything", sample: "bottlesFrame", effort: 1 },
  { id: "labelCheck", industry: "manufacturing", demo: "ocr", sample: "trilingual", effort: 1 },
  { id: "weld", industry: "manufacturing", demo: "defect-check", effort: 3 },
  { id: "dimensions", industry: "manufacturing", demo: "segment-anything", sample: "bottlesFrame", effort: 2 },
  { id: "packaging", industry: "manufacturing", demo: "defect-check", sample: "bread", effort: 2 },
  { id: "conveyorCount", industry: "manufacturing", demo: "people-counter", sample: "conveyorVideo", effort: 1 },
  { id: "machineZone", industry: "manufacturing", demo: "safety-zone", sample: "warehouseVideo", effort: 1 },
  { id: "ppe", industry: "manufacturing", demo: "ppe-check", sample: "hardhatFrame", effort: 2 },
  { id: "gauges", industry: "manufacturing", demo: "ocr", effort: 2 },
  { id: "fabric", industry: "textile", demo: "defect-check", effort: 3 },
  { id: "seams", industry: "textile", demo: "segment-anything", effort: 3 },
  { id: "shade", industry: "textile", demo: "defect-check", effort: 2 },
  { id: "garmentCount", industry: "textile", demo: "people-counter", sample: "conveyorVideo", effort: 1 },
  { id: "binPicking", industry: "robotics", demo: "segment-anything", sample: "bottlesFrame", effort: 3 },
  { id: "cobotSafety", industry: "robotics", demo: "safety-zone", sample: "workersVideo", effort: 2 },
  { id: "partPose", industry: "robotics", demo: "depth-estimation", effort: 3 },
  { id: "dock", industry: "logistics", demo: "object-detection", sample: "warehouseVideo", effort: 2 },
  { id: "forkliftProximity", industry: "logistics", demo: "safety-zone", sample: "warehouseVideo", effort: 2 },
  { id: "parcelSize", industry: "logistics", demo: "depth-estimation", effort: 2 },
  { id: "scanTunnel", industry: "logistics", demo: "barcode-scanner", sample: "codes", effort: 1 },
  { id: "damage", industry: "logistics", demo: "defect-check", sample: "manCar", effort: 2 },
  { id: "footfall", industry: "retail", demo: "people-counter", sample: "crowdVideo", effort: 1 },
  { id: "queues", industry: "retail", demo: "queue-dwell", sample: "crowdVideo", effort: 1 },
  { id: "shelves", industry: "retail", demo: "count-anything", sample: "warehouseFrame", effort: 2 },
  { id: "perimeter", industry: "security", demo: "safety-zone", sample: "workersVideo", effort: 1 },
  { id: "privacy", industry: "security", demo: "face-anonymizer", sample: "crowdVideo", effort: 1 },
  { id: "vehicleCount", industry: "traffic", demo: "people-counter", sample: "trafficVideo", effort: 1 },
  { id: "plates", industry: "traffic", demo: "plate-reader", sample: "carGreen", effort: 2 },
  { id: "driverFatigue", industry: "traffic", demo: "fatigue-monitor", sample: "driverVideo", effort: 2 },
  { id: "waybills", industry: "documents", demo: "ocr", sample: "invoice", effort: 1 },
  { id: "grading", industry: "agriculture", demo: "defect-check", sample: "bread", effort: 2 },
  { id: "livestock", industry: "agriculture", demo: "object-detection", sample: "street", effort: 2 },
  { id: "bakery", industry: "agriculture", demo: "defect-check", sample: "bread", effort: 1 },
  { id: "falls", industry: "healthcare", demo: "fall-detection", sample: "manLyingVideo", effort: 2 },
  { id: "stockCount", industry: "logistics", demo: "count-anything", sample: "warehouseFrame", effort: 1 },
  { id: "bottleCount", industry: "manufacturing", demo: "count-anything", sample: "bottlesFrame", effort: 1 },
  { id: "fireWatch", industry: "logistics", demo: "fire-smoke", sample: "fireSmokeVideo", effort: 2 },
  { id: "loneWorker", industry: "manufacturing", demo: "fall-detection", sample: "manLyingVideo", effort: 2 },
  { id: "stationUse", industry: "manufacturing", demo: "zone-occupancy", sample: "warehouseVideo", effort: 1 },
  { id: "loadingBays", industry: "logistics", demo: "zone-occupancy", sample: "trafficVideo", effort: 2 },
  { id: "counterStaffing", industry: "retail", demo: "zone-occupancy", sample: "crowdVideo", effort: 1 },
  { id: "unattendedBags", industry: "security", demo: "left-behind", sample: "luggageFloorVideo", effort: 1 },
  { id: "footageSearch", industry: "security", demo: "video-search", effort: 1 },
  { id: "gateAccess", industry: "logistics", demo: "plate-reader", sample: "carRed", effort: 2 },
  { id: "guestCheckin", industry: "documents", demo: "id-reader", sample: "passportSpecimen", effort: 1 },
  { id: "kycOnboarding", industry: "documents", demo: "id-reader", sample: "idSpecimen", effort: 2 },
  { id: "careHome", industry: "healthcare", demo: "fall-detection", sample: "personDownVideo", effort: 2 },
  { id: "livestockCount", industry: "agriculture", demo: "count-anything", effort: 2 },
];
