<?php

declare(strict_types=1);

namespace Lubomirfiala\Consent\Twig;

use Symfony\Component\Asset\Packages;
use Twig\Extension\AbstractExtension;
use Twig\TwigFunction;

final class ConsentExtension extends AbstractExtension
{
    private const PUBLIC_PATH = 'bundles/lubomirfialaconsent/';

    public function __construct(
        private readonly string $publicDir,
        private readonly ?Packages $packages = null,
    ) {
    }

    public function getFunctions(): array
    {
        return [
            new TwigFunction('lubomirfiala_consent_asset', $this->assetUrl(...)),
        ];
    }

    /**
     * The address of a built file of the bundle. Its `v` parameter changes with the file content,
     * so a browser gets the new file after an update of the package.
     */
    public function assetUrl(string $file): string
    {
        $path = self::PUBLIC_PATH . $file;
        $url = $this->packages?->getUrl($path) ?? '/' . $path;

        $source = $this->publicDir . '/' . basename($file);
        $hash = is_file($source) ? hash_file('xxh3', $source) : false;
        if (false === $hash) {
            return $url;
        }

        return $url . (str_contains($url, '?') ? '&' : '?') . 'v=' . substr($hash, 0, 10);
    }
}
