import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";

const STATIC_CRITICAL_ASSETS: string[] = [
    // Official Company Certifications (/company)
    "/images/certificates/mca-certificate-of-incorporation.webp",
    "/images/certificates/gst-registration-certificate.webp",
    "/images/certificates/startup-india-recognition.webp",
    "/images/certificates/msme-udyam-registration.webp",
    "/images/certificates/startuptn-logo.webp",
    // Key Section & Page Visuals
    "/avatar/siva-ceo.webp",
    "/images/home/business-doctor.png",
    "/images/careers-hero.webp",
    "/images/contact-hero.png",
];

function extractUrlsFromActivityImages(images: unknown): string[] {
    if (!Array.isArray(images)) return [];
    const urls: string[] = [];
    for (const item of images) {
        if (typeof item === "string" && item.trim()) {
            urls.push(item.trim());
        } else if (item && typeof item === "object" && "url" in item) {
            const url = (item as { url?: unknown }).url;
            if (typeof url === "string" && url.trim()) {
                urls.push(url.trim());
            }
        }
    }
    return urls;
}

function isValidImageUrl(url: string | null | undefined): url is string {
    if (!url || typeof url !== "string") return false;
    const trimmed = url.trim();
    if (!trimmed) return false;
    return trimmed.startsWith("/") || trimmed.startsWith("http://") || trimmed.startsWith("https://");
}

/**
 * Cached manifest of critical static and dynamic image URLs across all public pages.
 * Revalidated every 60s so newly uploaded blogs/projects are warmed automatically.
 */
export const getPreloadAssetUrls = unstable_cache(
    async (): Promise<string[]> => {
        const orderedSet = new Set<string>(STATIC_CRITICAL_ASSETS);

        try {
            const [
                activities,
                products,
                clientProjects,
                studentProjects,
                happimonials,
                orgLogos,
            ] = await Promise.all([
                prisma.activityPost
                    .findMany({ where: { isActive: true }, select: { images: true }, orderBy: [{ sortOrder: "asc" }, { activityDate: "desc" }] })
                    .catch(() => []),
                prisma.product
                    .findMany({ where: { isActive: true }, select: { screenshotUrl: true } })
                    .catch(() => []),
                prisma.clientProject
                    .findMany({ where: { isActive: true }, select: { imageUrl: true } })
                    .catch(() => []),
                prisma.studentProject
                    .findMany({ where: { isActive: true }, select: { imageUrl: true } })
                    .catch(() => []),
                prisma.happimonial
                    .findMany({ where: { isActive: true }, select: { thumbnailUrl: true } })
                    .catch(() => []),
                prisma.organizationLogo
                    .findMany({ where: { isActive: true }, select: { logoUrl: true } })
                    .catch(() => []),
            ]);

            // Prioritize Blog (ActivityPost) images first after certificates
            for (const act of activities) {
                for (const url of extractUrlsFromActivityImages(act.images)) {
                    if (isValidImageUrl(url)) orderedSet.add(url);
                }
            }
            for (const p of products) {
                if (isValidImageUrl(p.screenshotUrl)) orderedSet.add(p.screenshotUrl);
            }
            for (const cp of clientProjects) {
                if (isValidImageUrl(cp.imageUrl)) orderedSet.add(cp.imageUrl);
            }
            for (const sp of studentProjects) {
                if (isValidImageUrl(sp.imageUrl)) orderedSet.add(sp.imageUrl);
            }
            for (const h of happimonials) {
                if (isValidImageUrl(h.thumbnailUrl)) orderedSet.add(h.thumbnailUrl);
            }
            for (const ol of orgLogos) {
                if (isValidImageUrl(ol.logoUrl)) orderedSet.add(ol.logoUrl);
            }
        } catch {
            // Fall back safely to static critical assets
        }

        return Array.from(orderedSet);
    },
    ["ss40-global-preload-assets"],
    { revalidate: 60 }
);

