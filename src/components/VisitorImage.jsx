import React, { useState, useEffect } from 'react';
import { Image, Spinner, Box } from '@chakra-ui/react';
import client from '../services/client';
import PhotoViewer from './PhotoViewer';
import { imageEndpoint } from '../utils/imageEndpoint';

// `expandable`: clicar abre a foto ampliada em pop-up.
const VisitorImage = ({
    imagePath,
    alt = "Foto do visitante",
    boxSize = "80px",
    objectFit = "cover",
    borderRadius = "md",
    expandable = false,
    ...props
}) => {
    const [expanded, setExpanded] = useState(false);
    const [imageUrl, setImageUrl] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        if (!imagePath) {
            setLoading(false);
            setError(true);
            return;
        }

        let objectUrl = null;
        let cancelled = false;

        const loadImage = async () => {
            try {
                setLoading(true);
                setError(false);

                // Caminho desconhecido (dado antigo): mostra "Sem foto" sem erro.
                const endpoint = imageEndpoint(imagePath);
                if (!endpoint) {
                    setError(true);
                    setLoading(false);
                    return;
                }

                // Fazer requisição com token JWT
                const response = await client.get(endpoint, {
                    responseType: 'blob',
                });

                if (cancelled) return;

                // Criar URL do blob para exibir a imagem
                const imageBlob = new Blob([response.data], {
                    type: response.headers['content-type'] || 'image/jpeg'
                });
                objectUrl = URL.createObjectURL(imageBlob);

                setImageUrl(objectUrl);
                setLoading(false);
            } catch (error) {
                if (cancelled) return;
                console.error('Erro ao carregar imagem do visitante:', error);
                setError(true);
                setLoading(false);
            }
        };

        loadImage();

        // Cleanup: revogar URL do objeto quando o componente desmontar
        return () => {
            cancelled = true;
            if (objectUrl) {
                URL.revokeObjectURL(objectUrl);
            }
        };
    }, [imagePath]);

    if (loading) {
        return (
            <Box
                boxSize={boxSize}
                display="flex"
                alignItems="center"
                justifyContent="center"
                borderRadius={borderRadius}
                border="1px solid"
                borderColor="gray.200"
            >
                <Spinner size="sm" />
            </Box>
        );
    }

    if (error || !imageUrl) {
        return (
            <Box
                boxSize={boxSize}
                display="flex"
                alignItems="center"
                justifyContent="center"
                borderRadius={borderRadius}
                border="1px solid"
                borderColor="gray.200"
                bg="gray.100"
                fontSize="xs"
                color="gray.500"
                textAlign="center"
            >
                Sem foto
            </Box>
        );
    }

    const photo = (
        <Image
            src={imageUrl}
            alt={alt}
            boxSize={boxSize}
            objectFit={objectFit}
            borderRadius={borderRadius}
            {...props}
        />
    );
    if (!expandable) return photo;

    return (
        <>
            <button
                type="button"
                className="block cursor-zoom-in"
                title="Ampliar foto"
                aria-label={`Ampliar ${alt}`}
                onClick={() => setExpanded(true)}
            >
                {photo}
            </button>
            <PhotoViewer src={imageUrl} alt={alt} isOpen={expanded} onClose={() => setExpanded(false)} />
        </>
    );
};

export default VisitorImage;