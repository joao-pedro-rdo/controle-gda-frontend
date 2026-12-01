import React, { useState, useRef } from 'react';
import { Box, Button, Image, Flex, Text, useToast } from '@chakra-ui/react';
import Webcam from 'react-webcam';
import { ICONS } from '../../icons';
import client from '../../../services/client.js';

function ImageCapture({ onImageCapture, showImportFromSystem = true }) {
    const [preview, setPreview] = useState(null);
    const [showCamera, setShowCamera] = useState(false);
    const [isLoading, setIsLoading] = useState(false); // Para o botão de importar
    const fileInputRef = useRef(null);
    const webcamRef = useRef(null);
    const toast = useToast();

    // Função para lidar com upload de arquivos
    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                handleCaptureOrSelect(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    // Função para capturar foto da webcam
    const capturePhoto = () => {
        // Configuramos para capturar a imagem em alta qualidade
        const imageSrc = webcamRef.current.getScreenshot({
            width: 1280,
            height: 720,
        });
        handleCaptureOrSelect(imageSrc);
    };

    // Função para importar foto do sistema de vigilância
    const importFromSurveillance = async () => {
        try {
            setIsLoading(true);
            // Substitua esta URL pela API real do seu sistema de vigilância
            const response = await client.get('/surveillance/latest-photo');

            if (response.data && response.data.imageBase64) {
                setPreview(response.data.imageBase64);
                onImageCapture(response.data.imageBase64);

                toast({
                    title: 'Foto importada',
                    description: 'Foto do sistema de vigilância importada com sucesso',
                    status: 'success',
                    duration: 3000,
                    isClosable: true,
                });
            } else {
                throw new Error('Imagem não disponível');
            }
        } catch (error) {
            console.error('Erro ao importar imagem:', error);
            toast({
                title: 'Erro',
                description: 'Não foi possível importar a foto do sistema de vigilância',
                status: 'error',
                duration: 5000,
                isClosable: true,
            });
        } finally {
            setIsLoading(false);
        }
    };

    // Configurações melhoradas para a webcam
    const videoConstraints = {
        width: { ideal: 1920 },
        height: { ideal: 1080 },
        facingMode: 'user',
        aspectRatio: 4 / 3,
    };

    // Atualize a função onImageCapture para passar o preview (base64)
    const handleCaptureOrSelect = (base64Image) => {
        setPreview(base64Image);
        onImageCapture(base64Image); // Chama a função passada pelo pai
        setShowCamera(false); // Fecha a câmera se estava aberta
    };

    return (
        <div className="w-full">
            {/* Área de preview da imagem */}
            {preview ? (
                <div className="mb-3 flex justify-center">
                    <img src={preview} alt="Foto preview" className="w-48 h-64 object-cover rounded-md" />
                </div>
            ) : showCamera ? (
                <div className="mb-3 relative">
                    {/* Modal da câmera com tamanho aumentado */}
                    <div className="border-2 border-dashed border-gray-500 rounded-md p-2 flex flex-col items-center w-full max-w-lg mx-auto">
                        <Webcam
                            audio={false}
                            ref={webcamRef}
                            screenshotFormat="image/jpeg"
                            videoConstraints={videoConstraints}
                            className="w-full h-auto rounded"
                        />
                        <div className="mt-3 flex flex-col sm:flex-row justify-center gap-3 w-full sm:w-auto">
                            <Button
                                colorScheme="brand"
                                leftIcon={<ICONS.camera aria-hidden="true" />}
                                className="w-full sm:w-auto"
                                onClick={capturePhoto}
                                size="md"
                            >
                                Tirar Foto
                            </Button>
                            <Button
                                colorScheme="gray"
                                leftIcon={<ICONS.cancelar aria-hidden="true" />}
                                className="w-full sm:w-auto"
                                onClick={() => setShowCamera(false)}
                                size="md"
                            >
                                Cancelar
                            </Button>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="mb-3 w-48 h-64 bg-gray-100 rounded mx-auto flex flex-col items-center justify-center gap-2 text-gray-600 border-2 border-dashed border-gray-500">
                    <ICONS.nome aria-hidden="true" className="text-5xl text-gray-400" />
                    <span className="text-center">Sem foto</span>
                </div>
            )}

            {/* Botões para interação */}
            <div className="flex flex-col sm:flex-row sm:flex-wrap xl:flex-col justify-center gap-2 mt-2">
                {!showCamera && (
                    <>
                        <Button
                            colorScheme="brand"
                            variant="outline"
                            leftIcon={<ICONS.camera aria-hidden="true" />}
                            className="w-full sm:w-auto xl:w-full"
                            onClick={() => setShowCamera(true)}
                        >
                            Abrir Câmera
                        </Button>
                        <Button
                            colorScheme="brand"
                            variant="outline"
                            leftIcon={<ICONS.foto aria-hidden="true" />}
                            className="w-full sm:w-auto xl:w-full"
                            onClick={() => fileInputRef.current.click()}
                        >
                            Selecionar Imagem
                        </Button>
                        {showImportFromSystem && ( // Renderiza condicionalmente
                            <Button
                                colorScheme="brand"
                                variant="outline"
                                leftIcon={<ICONS.foto aria-hidden="true" />}
                                className="w-full sm:w-auto xl:w-full"
                                onClick={importFromSurveillance}
                                isLoading={isLoading}
                                loadingText="Importando..."
                            >
                                Importar do Sistema
                            </Button>
                        )}
                        {preview && (
                            <Button
                                colorScheme="danger"
                                variant="outline"
                                leftIcon={<ICONS.excluir aria-hidden="true" />}
                                className="w-full sm:w-auto xl:w-full"
                                onClick={() => {
                                    setPreview(null);
                                    onImageCapture(null); // Informa ao pai que a imagem foi removida
                                }}
                            >
                                Remover
                            </Button>
                        )}
                    </>
                )}
                <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                        const file = e.target.files[0];
                        if (file) {
                            const reader = new FileReader();
                            reader.onloadend = () => {
                                handleCaptureOrSelect(reader.result);
                            };
                            reader.readAsDataURL(file);
                        }
                        e.target.value = null; // Para permitir selecionar o mesmo arquivo novamente
                    }}
                    ref={fileInputRef}
                    style={{ display: 'none' }}
                />
            </div>
        </div>
    );
}

export default ImageCapture;
