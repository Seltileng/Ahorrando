/**
 * Every landing-page image lives here. To use real artwork:
 *   1. Drop the file into /public/images (e.g. /public/images/hero.jpg)
 *   2. Set `src` below to "/images/hero.jpg"
 * ImageSlot switches from the dashed placeholder to next/image automatically.
 */
export interface ImageSlotConfig {
  /** Leave empty to show the dashed placeholder. */
  src: string;
  /** Recommended file name, shown in the placeholder. */
  label: string;
  width: number;
  height: number;
  alt: string;
  /** Short art-direction note shown in the placeholder. */
  description: string;
}

export const images = {
  hero: {
    src: "",
    label: "hero.jpg",
    width: 1200,
    height: 900,
    alt: "A group of savers smiling together at a community meeting",
    description: "Group of savers, warm and natural light",
  },
  problem: {
    src: "",
    label: "problem.jpg",
    width: 800,
    height: 600,
    alt: "A paper ledger and cash on a wooden table",
    description: "Paper ledger and cash on a table",
  },
  step1: {
    src: "",
    label: "step-1.jpg",
    width: 600,
    height: 450,
    alt: "A circle organiser setting up a savings group on a phone",
    description: "Creating a circle on a phone",
  },
  step2: {
    src: "",
    label: "step-2.jpg",
    width: 600,
    height: 450,
    alt: "A small group of members joining a savings circle",
    description: "Members joining through an invite link",
  },
  step3: {
    src: "",
    label: "step-3.jpg",
    width: 600,
    height: 450,
    alt: "A member making a weekly contribution",
    description: "Members contributing each cycle",
  },
  step4: {
    src: "",
    label: "step-4.jpg",
    width: 600,
    height: 450,
    alt: "A member receiving the circle payout",
    description: "A member receiving the payout",
  },
  appPreview: {
    src: "",
    label: "app-preview.png",
    width: 1000,
    height: 700,
    alt: "Preview of the Ahorrando circle dashboard",
    description: "Circle dashboard preview",
  },
  cooperative: {
    src: "",
    label: "cooperative.jpg",
    width: 900,
    height: 700,
    alt: "A market association meeting around a table",
    description: "Market association meeting",
  },
  avatar1: {
    src: "",
    label: "avatar-1.jpg",
    width: 200,
    height: 200,
    alt: "Portrait of Adaeze N., illustrative testimonial",
    description: "Portrait",
  },
  avatar2: {
    src: "",
    label: "avatar-2.jpg",
    width: 200,
    height: 200,
    alt: "Portrait of Tunde A., illustrative testimonial",
    description: "Portrait",
  },
  avatar3: {
    src: "",
    label: "avatar-3.jpg",
    width: 200,
    height: 200,
    alt: "Portrait of Chiamaka O., illustrative testimonial",
    description: "Portrait",
  },
} as const satisfies Record<string, ImageSlotConfig>;

export type ImageKey = keyof typeof images;
