<?php
declare(strict_types=1);
const VIDEO_DIR = __DIR__.'/../storage/videos';

// Inspect ISO BMFF box boundaries and require an actual video track, including
// when a phone writes the movie header after its media data.
function mp4Boxes(string $bytes, int $start, int $end): Generator {
    while ($start < $end) {
        if ($end - $start < 8) reject(422, 'Vidéo MP4 incomplète.');
        $size = unpack('N', $bytes, $start)[1];
        $type = substr($bytes, $start + 4, 4);
        $header = 8;
        if ($size === 1) {
            if ($end - $start < 16 || unpack('N', $bytes, $start + 8)[1] !== 0) reject(422, 'Bloc MP4 invalide.');
            $size = unpack('N', $bytes, $start + 12)[1];
            $header = 16;
        } elseif ($size === 0) {
            $size = $end - $start;
        }
        if ($size < $header || $size > $end - $start) reject(422, 'Taille de bloc MP4 invalide.');
        yield [$type, $start + $header, $start + $size];
        $start += $size;
    }
}
function hasVideoTrack(string $bytes, int $start, int $end): bool {
    foreach (mp4Boxes($bytes, $start, $end) as [$type, $a, $b]) {
        if ($type !== 'trak') continue;
        foreach (mp4Boxes($bytes, $a, $b) as [$child, $c, $d]) {
            if ($child !== 'mdia') continue;
            foreach (mp4Boxes($bytes, $c, $d) as [$box, $e, $f]) {
                if ($box === 'hdlr' && $f - $e >= 12 && substr($bytes, $e + 8, 4) === 'vide') return true;
            }
        }
    }
    return false;
}
function saveVideo(mixed $encoded, int $limit): string {
    if (!is_string($encoded) || $limit <= 0 || strlen($encoded) > 4 * ceil($limit / 3))
        reject(422, 'Vidéo trop volumineuse ou désactivée.');
    $bytes = base64_decode($encoded, true);
    if (!$bytes || strlen($bytes) > $limit || (new finfo(FILEINFO_MIME_TYPE))->buffer($bytes) !== 'video/mp4')
        reject(422, 'Choisissez une vidéo au format MP4.');
    $video = false;
    $media = false;
    foreach (mp4Boxes($bytes, 0, strlen($bytes)) as [$type, $start, $end]) {
        if ($type === 'moov' && hasVideoTrack($bytes, $start, $end)) $video = true;
        if ($type === 'mdat' && $end > $start) $media = true;
    }
    if (!$video || !$media) reject(422, 'Le fichier doit contenir une piste vidéo MP4.');
    $name = bin2hex(random_bytes(20)).'.mp4';
    if (file_put_contents(VIDEO_DIR.'/'.$name, $bytes) !== strlen($bytes)) {
        @unlink(VIDEO_DIR.'/'.$name);
        reject(500, 'Écriture de la vidéo impossible.');
    }
    return $name;
}
function streamVideo(int $id): never {
    $row = one("SELECT video_file FROM listings WHERE id=? AND status<>'deleted'", [$id]);
    $name = $row['video_file'] ?? '';
    if (!preg_match('/^[a-f0-9]{40}\.mp4$/D', $name) || !($file = @fopen(VIDEO_DIR.'/'.$name, 'rb')))
        reject(404, 'Vidéo introuvable.');
    $size = fstat($file)['size'];
    $first = 0;
    $last = $size - 1;
    header('Accept-Ranges: bytes');
    if (isset($_SERVER['HTTP_RANGE'])) {
        $range = $_SERVER['HTTP_RANGE'];
        $valid = preg_match('/^bytes=(\d*)-(\d*)$/D', $range, $m);
        if ($valid && $m[1] === '') {
            $valid = (int)$m[2] > 0;
            $first = max(0, $size - (int)$m[2]);
        } elseif ($valid) {
            $first = (int)$m[1];
            if ($m[2] !== '') $last = min($last, (int)$m[2]);
        }
        if (!$valid || $first > $last) {
            http_response_code(416);
            header("Content-Range: bytes */$size");
            exit;
        }
        http_response_code(206);
        header("Content-Range: bytes $first-$last/$size");
    }
    header('Content-Type: video/mp4');
    header('Content-Length: '.($last - $first + 1));
    if ($_SERVER['REQUEST_METHOD'] !== 'HEAD') {
        fseek($file, $first);
        $out = fopen('php://output', 'wb');
        stream_copy_to_stream($file, $out, $last - $first + 1);
    }
    fclose($file);
    exit;
}
