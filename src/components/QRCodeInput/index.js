import React, { useEffect, useState, useRef } from 'react';
import { Box, Button, Flex, Text, useToast } from '@chakra-ui/react';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import styled from 'styled-components';
import { ICONS } from '../icons';

const CamBox = styled.div`
  width: 400px;
  max-width: 90%;
  margin-bottom: 20px;

  @media (max-width: 768px) {
    width: 300px;
  }
`;

// Fila única da câmera, no módulo para valer também entre montagens (câmera,
// leitor, câmera): a próxima só abre depois que a anterior terminar de desligar.
let cameraQueue = Promise.resolve();

// Só para os testes: descarta a espera da câmera anterior.
export const resetCameraQueue = () => {
    cameraQueue = Promise.resolve();
};

const QRCodeInput = ({ onScan, onError, showRawData = false }) => {
    const [isFacingUser, setIsFacingUser] = useState(false);
    const qrBoxRef = useRef(null);
    const toast = useToast();
    const qrScannerIdRef = useRef('qr-reader-' + Math.random().toString(36).substring(2, 15));
    const lastErrorToastRef = useRef(0);
    const scannerInitializedRef = useRef(false);

    useEffect(() => {
        // Verificar se o navegador suporta as APIs necessárias
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            showToastWithThrottle({
                title: "Navegador incompatível",
                description: "Seu navegador não suporta acesso à câmera. Tente usar um navegador moderno como Chrome ou Firefox.",
                status: "error",
                duration: 8000,
                isClosable: true,
            });
            onError(new Error("Browser not supported"));
        }
    }, []);

    useEffect(() => {
        // Instância local: a limpeza deste efeito desliga exatamente esta câmera.
        let cancelled = false;

        const started = cameraQueue.then(async () => {
            if (cancelled) return null;

            const config = {
                fps: 5,
                qrbox: { width: 250, height: 250 },
                aspectRatio: 1.0,
                showTorchButtonIfSupported: true,
                formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
                disableFlip: false,
                verbose: false  // Desativar logs verbosos
            };

            const facingMode = isFacingUser ? "user" : "environment";

            let html5QrCode;
            try {
                html5QrCode = new Html5Qrcode(qrScannerIdRef.current);
                await html5QrCode.start(
                    { facingMode },
                    config,
                    (decodedText) => {
                        if (!cancelled) handleQrCodeSuccess(decodedText);
                    },
                    (error) => {
                        if (!cancelled) handleQrCodeError(error);
                    }
                );
            } catch (err) {
                // Não abriu: não há o que parar (a biblioteca lança se não está rodando).
                if (!cancelled) {
                    console.error("Erro ao iniciar scanner:", err);

                    showToastWithThrottle({
                        title: "Erro na câmera",
                        description: "Verifique se você permitiu o acesso à câmera",
                        status: "error",
                        duration: 5000,
                        isClosable: true,
                    });

                    onError(err);
                }
                return null;
            }

            if (!cancelled) {
                scannerInitializedRef.current = true;

                showToastWithThrottle({
                    title: "Câmera ativada",
                    description: "Aponte para um QR Code para escanear",
                    status: "success",
                    duration: 3000,
                    isClosable: true,
                });
            }
            return html5QrCode;
        });

        return () => {
            cancelled = true;
            scannerInitializedRef.current = false;
            // Espera o start terminar (ou falhar) e só então para e limpa.
            // Nunca rejeita: uma falha aqui não pode travar as próximas câmeras.
            cameraQueue = started
                .then(async (html5QrCode) => {
                    if (!html5QrCode) return;
                    await html5QrCode.stop();
                    html5QrCode.clear();
                })
                .catch((err) => console.error("Erro ao parar scanner:", err));
        };
    }, [isFacingUser]);

    const showToastWithThrottle = (toastOptions) => {
        const now = Date.now();
        if (now - lastErrorToastRef.current > 5000) {
            lastErrorToastRef.current = now;
            toast(toastOptions);
        }
    };

    const handleQrCodeSuccess = (decodedText) => {
        try {
            // Se showRawData estiver habilitado, vamos mostrar o texto bruto
            const result = JSON.parse(decodedText);

            // Chamar onScan com o objeto parseado e o texto bruto
            onScan(result, decodedText);
        } catch (error) {
            // Se não conseguir parsear, mostrar o erro e o texto bruto para depuração

            if (showRawData) {
                // Chamar onScan apenas com o texto bruto (não parseado)
                onScan(null, decodedText);
            }

            showToastWithThrottle({
                title: "QR Code inválido",
                description: "Formato de QR Code não reconhecido",
                status: "error",
                duration: 3000,
                isClosable: true,
            });
        }
    };

    const handleQrCodeError = (error) => {
        // Verificar se o erro é apenas uma mensagem de diagnóstico normal da biblioteca
        if (!scannerInitializedRef.current ||
            error?.name === "NotReadableError" ||
            error?.name === "OverconstrainedError" ||
            error?.name === "NotFoundException" || // Common error when no QR code is found in frame
            // Adicionar mais padrões para filtrar todas as variantes dessa mensagem
            error?.message?.includes("MultiFormat Readers") ||
            error?.message?.includes("QR code parse error") ||
            error?.message?.includes("No MultiFormat Readers were able to detect") ||
            error?.message?.includes("No barcode or QR code detected")) {
            return;
        }

        // Apenas erros realmente críticos vão chegar aqui
        onError(error);
    };

    // Só muda a câmera: a limpeza do efeito desliga a atual antes da próxima abrir.
    const toggleCamera = () => setIsFacingUser((value) => !value);

    const SwitchIcon = ICONS.trocarCamera;

    return (
        <Box>
            <CamBox ref={qrBoxRef}>
                <div id={qrScannerIdRef.current} style={{ width: '100%' }} />
                <Text textAlign="center" mt={2} color="brand.700">
                    Escaneamento ativo - posicione o QR Code na área acima
                </Text>
            </CamBox>
            <Flex justify="center" mb={4}>
                <Button
                    onClick={toggleCamera}
                    colorScheme="brand"
                    size="sm"
                    minH="44px"
                    leftIcon={<SwitchIcon aria-hidden="true" />}
                >
                    Alternar Câmera
                </Button>
            </Flex>
        </Box>
    );
};

export default QRCodeInput;
