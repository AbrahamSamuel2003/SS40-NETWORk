import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

async function convertMediaToWebp() {
    const mediaDir = path.join(process.cwd(), 'storage', 'uploads', 'media');
    if (!fs.existsSync(mediaDir)) {
        console.log('No media directory found at', mediaDir);
        return;
    }

    const files = fs.readdirSync(mediaDir);
    let convertedCount = 0;

    for (const file of files) {
        const ext = path.extname(file).toLowerCase();
        if (['.png', '.jpg', '.jpeg'].includes(ext)) {
            const baseName = path.basename(file, ext);
            const webpName = `${baseName}.webp`;
            const fullPath = path.join(mediaDir, file);
            const webpPath = path.join(mediaDir, webpName);

            if (!fs.existsSync(webpPath)) {
                try {
                    const origStat = fs.statSync(fullPath);
                    await sharp(fullPath)
                        .webp({ quality: 82, effort: 4 })
                        .toFile(webpPath);
                    const newStat = fs.statSync(webpPath);
                    console.log(`✓ Converted ${file} (${Math.round(origStat.size / 1024)} KB) -> ${webpName} (${Math.round(newStat.size / 1024)} KB)`);
                    convertedCount++;
                } catch (err) {
                    console.warn(`! Failed to convert ${file}:`, err.message);
                }
            }
        }
    }

    console.log(`Media WebP optimization complete. Converted ${convertedCount} legacy files.`);
}

convertMediaToWebp().catch(console.error);

