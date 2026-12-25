<?php
// Run: php tests/shipped_builds.php
require __DIR__ . '/../public/api/lib.php';
function check(bool $ok, string $what): void { if (!$ok) { fwrite(STDERR, "FAIL: $what\n"); exit(1); } }

$shipped = [['slug' => 'a', 'image' => '/work/a.webp'], ['slug' => 'b', 'image' => '/work/b.webp'], ['slug' => 'c', 'image' => '/work/c.webp']];
$saved = ['builds' => [['slug' => 'a', 'image' => '/work/old.svg'], ['slug' => 'b', 'image' => '/uploads/mine.png'], ['slug' => 'own', 'image' => '/uploads/x.png']]];

$out = with_shipped_builds($saved, $shipped);
check(array_column($out['builds'], 'slug') === ['a', 'b', 'own', 'c'], 'new builds are added, saved ones keep their order');
check($out['builds'][0]['image'] === '/work/a.webp', 'placeholder art is replaced');
check($out['builds'][1]['image'] === '/uploads/mine.png', 'uploaded images are kept');

array_pop($out['builds']); // admin deletes c, then saves
check(count(with_shipped_builds($out, $shipped)['builds']) === 3, 'a deleted build stays deleted');
$shipped[] = ['slug' => 'd', 'image' => '/work/d.webp'];
check(array_column(with_shipped_builds($out, $shipped)['builds'], 'slug') === ['a', 'b', 'own', 'd'], 'the next deploy adds only its new build');
echo "ok\n";
