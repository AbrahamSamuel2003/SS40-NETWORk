import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

// Define the content types based on file extensions
const mimeTypes: Record<string, string> = {
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.webp': 'image/webp',
    '.avif': 'image/avif',
    '.pdf': 'application/pdf',
    '.txt': 'text/plain',
};

export async function GET(
    request: Request,
    { params }: { params: Promise<{ path: string[] }> }
) {
    try {
        // Await the params object (required in Next.js 15+)
        const resolvedParams = await params;
        const filePathArray = resolvedParams.path;
        
        if (!filePathArray || filePathArray.length === 0) {
            return new NextResponse('File not found', { status: 404 });
        }

        // Secure the path to prevent directory traversal attacks
        const cleanPath = filePathArray.map(p => path.basename(p)).join('/');
        
        // Target the storage directory outside of public/
        let targetFilePath = path.join(process.cwd(), 'storage', 'uploads', ...cleanPath.split('/'));

        // Automatic WebP content negotiation for images
        const acceptHeader = request.headers.get('accept') || '';
        const ext = path.extname(targetFilePath).toLowerCase();
        let isServingWebP = false;

        if (acceptHeader.includes('image/webp') && ['.png', '.jpg', '.jpeg'].includes(ext)) {
            const baseWithoutExt = targetFilePath.slice(0, -ext.length);
            const webpCandidate = `${baseWithoutExt}.webp`;
            try {
                await fs.access(webpCandidate);
                targetFilePath = webpCandidate;
                isServingWebP = true;
            } catch {
                // Keep original target if WebP does not exist
            }
        }

        let stat;
        try {
            stat = await fs.stat(targetFilePath);
        } catch {
            return new NextResponse('File not found', { status: 404 });
        }

        // Generate strong ETag based on file size and modification timestamp
        const etag = `W/"${stat.size.toString(16)}-${Math.floor(stat.mtimeMs).toString(16)}"`;
        const ifNoneMatch = request.headers.get('if-none-match');

        const headers = new Headers({
            'Content-Type': isServingWebP ? 'image/webp' : (mimeTypes[path.extname(targetFilePath).toLowerCase()] || 'application/octet-stream'),
            'Cache-Control': 'public, max-age=31536000, immutable',
            'ETag': etag,
            'Vary': 'Accept',
        });

        if (ifNoneMatch && ifNoneMatch === etag) {
            return new NextResponse(null, { status: 304, headers });
        }

        // Read and stream file buffer
        const fileBuffer = await fs.readFile(targetFilePath);

        return new NextResponse(fileBuffer, {
            status: 200,
            headers,
        });
    } catch (error) {
        console.error('Error serving file:', error);
        return new NextResponse('Internal Server Error', { status: 500 });
    }
}
