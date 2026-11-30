import { useState, useRef, useEffect } from "react";
import { Box, Button, Image, IconButton, useToast } from "@chakra-ui/react";
import { ICONS } from "../../icons";
import { PhotoCapture } from "./PhotoCapture";

const ImageUpload = ({ onFileSelect, onImageCapture, currentImage }) => {
    const [previewImage, setPreviewImage] = useState(null);
    const [imageBase64, setImageBase64] = useState("");
    const fileInputRef = useRef(null);
    const toast = useToast();

    const showError = (description) =>
        toast({ description, status: "error", duration: 5000, isClosable: true });

    useEffect(() => {
        if (currentImage) {
            setPreviewImage(`/api/images/pessoas-nao-autorizadas/${currentImage.split("/").pop()}`);
        }
    }, [currentImage]);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (!file.type.startsWith("image/")) {
                showError("Por favor, selecione apenas arquivos de imagem");
                return;
            }

            if (file.size > 5 * 1024 * 1024) {
                showError("A imagem deve ter no máximo 5MB");
                return;
            }

            onFileSelect(file);
            const reader = new FileReader();
            reader.onload = (e) => {
                setPreviewImage(e.target.result);
            };
            reader.readAsDataURL(file);
            setImageBase64("");
            onImageCapture("");
        }
    };

    const handleImageCapture = (imageData) => {
        setImageBase64(imageData);
        setPreviewImage(imageData);
        onImageCapture(imageData);
        onFileSelect(null);
    };

    const removeImage = () => {
        setPreviewImage(null);
        setImageBase64("");
        onFileSelect(null);
        onImageCapture("");
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const openFileSelector = () => {
        fileInputRef.current?.click();
    };

    return (
        <div>
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*"
                style={{ display: "none" }}
            />

            {previewImage && (
                <Box position="relative" display="inline-block" mb={4}>
                    <Image
                        src={previewImage}
                        alt="Preview"
                        maxWidth="200px"
                        maxHeight="200px"
                        objectFit="cover"
                        border="2px solid"
                        borderColor="gray.300"
                        borderRadius="md"
                    />
                    <IconButton
                        icon={<ICONS.excluir aria-hidden="true" />}
                        aria-label="Remover imagem"
                        size="sm"
                        colorScheme="danger"
                        variant="outline"
                        bg="white"
                        position="absolute"
                        top={-2}
                        right={-2}
                        onClick={removeImage}
                    />
                </Box>
            )}

            {!previewImage && (
                <div className="w-full h-48 bg-gray-100 rounded-md flex items-center justify-center border-2 border-dashed border-gray-500 mb-4">
                    <p className="text-sm text-gray-600">Sem imagem</p>
                </div>
            )}

            <div className="flex flex-col sm:flex-row gap-2 mt-2">
                <Button
                    leftIcon={<ICONS.foto aria-hidden="true" />}
                    onClick={openFileSelector}
                    colorScheme="brand"
                    variant="outline"
                    className="w-full sm:w-auto"
                    size="sm"
                >
                    Selecionar Arquivo
                </Button>
                <PhotoCapture onImageCapture={handleImageCapture} showImportFromSystem={false} />
            </div>
        </div>
    );
};

export default ImageUpload;
