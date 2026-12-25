<?php

declare(strict_types=1);

namespace Lubomirfiala\Consent;

use Lubomirfiala\Consent\Twig\ConsentExtension;
use Symfony\Component\DependencyInjection\ContainerBuilder;
use Symfony\Component\DependencyInjection\Loader\Configurator\ContainerConfigurator;
use Symfony\Component\HttpKernel\Bundle\AbstractBundle;

use function Symfony\Component\DependencyInjection\Loader\Configurator\service;

final class LubomirfialaConsentBundle extends AbstractBundle
{
    public function loadExtension(array $config, ContainerConfigurator $container, ContainerBuilder $builder): void
    {
        $container->services()
            ->set(ConsentExtension::class)
            ->args([$this->getPath() . '/public', service('assets.packages')->nullOnInvalid()])
            ->tag('twig.extension');
    }

    public function prependExtension(ContainerConfigurator $container, ContainerBuilder $builder): void
    {
        // Twig reads a configured path before the paths of a bundle. The templates in templates/sulu
        // therefore replace the Google Tag Manager templates of the Sulu website bundle.
        $builder->prependExtensionConfig('twig', [
            'paths' => [$this->getPath() . '/templates/sulu' => 'SuluWebsite'],
        ]);
    }
}
