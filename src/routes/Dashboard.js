import { Badge, Button, Icon, Text, useToast } from "@chakra-ui/react";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import { useEffect, useState } from "react";
import client from "../services/client";
import { format } from "date-fns";
import { pt } from "date-fns/locale";
import StatusBadge from "../components/StatusBadge";
import VisitorImage from "../components/VisitorImage";
import { ICONS } from "../components/icons";
import { isInside } from "../utils/inside";

// Linha de dado: ícone + rótulo (dt) e valor em negrito (dd).
const Field = ({ icon, label, children }) => (
  <div className="mt-1">
    <dt className="inline-flex items-center gap-1 text-gray-700">
      <Icon as={ICONS[icon]} boxSize="14px" color="brand.500" aria-hidden="true" />
      {label}:
    </dt>{" "}
    <dd className="inline font-bold break-words">{children}</dd>
  </div>
);

const Dashboard = () => {
  const auth = useAuth();
  const toast = useToast();
  const [entries, setEntries] = useState();

  useEffect(() => {
    const request = async () => {
      const response = await client.get("/entries");
      if (response?.data) {
        setEntries(response.data);
      }
    };
    request();
  }, []);

  const handleExit = async (id) => {
    try {
      // Buscar os dados completos da entrada
      const entryResponse = await client.get(`/entries/${id}`);
      const entryData = entryResponse.data;

      const exitPayload = {
        entryId: id,
        name: entryData.name,
        idNumber: entryData.idNumber,
        phoneNumber: entryData.phoneNumber,
        licensePlate: entryData.licensePlate,
        carModel: entryData.carModel,
        color: entryData.color,
        target: entryData.target,
        contactPerson: entryData.contactPerson,
        isVisitor: entryData.isVisitor,
        isPermissionario: entryData.isPermissionario,
        imagePath: entryData.imagePath, // Passar imagePath diretamente
      };

      // Se for permissionário, adicionar CPF
      if (entryData.isPermissionario && entryData.idNumber) {
        exitPayload.CPF = entryData.idNumber;
      }

      // Chamar nova rota de saída
      await client.post("/exits", exitPayload, {
        headers: {
          "Content-Type": "application/json",
        },
      });

      // Recarregar os dados após a atualização
      const entriesResponse = await client.get("/entries");
      if (entriesResponse?.data) {
        setEntries(entriesResponse.data);
      }
    } catch (error) {
      console.error("Erro ao registrar saída:", error);
      console.error("Detalhes do erro:", error.response?.data);
      toast({
        status: "error",
        title: "Erro ao registrar saída. Tente novamente.",
        isClosable: true,
      });
    }
  };

  const inside = entries ? entries.filter(isInside) : undefined;

  return (
    <div className="flex min-h-screen flex-col bg-page">
      <Navbar />

      <main className="flex-1">
        {["Guarda", "S2", "Scmt", "SFPC"].includes(auth.user.role) ? (
          <div className="mx-auto w-[92%] max-w-7xl py-4">
            <h1 className="mb-4 flex items-center gap-2 text-2xl font-bold text-gray-900">
              <Icon as={ICONS.usuarios} aria-hidden="true" />
              No interior do quartel
            </h1>

            {inside && inside.length === 0 && (
              <p className="flex items-center gap-2 text-gray-800">
                <Icon as={ICONS.vazio} aria-hidden="true" />
                Ninguém no interior do quartel
              </p>
            )}

            {inside && inside.length > 0 && (
              <div className="grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(min(100%,310px),1fr))]">
                {inside.map((el) => {
                  const newDate = format(
                    Date.parse(el.time),
                    "dd/MM/y HH:mm:ss",
                    { locale: pt }
                  );

                  return (
                    <article
                      key={el.id}
                      className="flex flex-col rounded-lg border-2 border-cardBorder bg-white p-3"
                    >
                      <StatusBadge
                        icon="horario"
                        colorScheme="success"
                        display="flex"
                        justifyContent="center"
                        gap="2"
                        borderRadius="full"
                        px="2"
                        fontSize="0.9rem"
                        textTransform="none"
                      >
                        {el.type}: {newDate}
                      </StatusBadge>

                      <div className="mt-3 flex gap-3">
                        <div className="shrink-0">
                          <VisitorImage imagePath={el.imagePath} alt={`Foto de ${el.name}`} expandable />
                        </div>

                        <dl className="min-w-0 flex-1 break-words">
                          <Field icon="nome" label="Nome">
                            {el.name}
                          </Field>
                          <Field icon="telefone" label="Telefone">
                            {el.phoneNumber}
                          </Field>
                          {/* Permissionário: o veículo tem registro próprio */}
                          {el.licensePlate && (
                            <>
                              <Field icon="veiculo" label="Carro">
                                {el.carModel} - {el.color}
                              </Field>
                              <Field icon="veiculo" label="Placa">
                                {el.licensePlate}
                              </Field>
                            </>
                          )}
                          <Field icon="destino" label="Destino">
                            {el.target}
                          </Field>
                          {el.isPermissionario ? (
                            <Field icon="tipo" label="Tipo">
                              <Badge colorScheme="success" variant="solid">
                                PERMISSIONÁRIO
                              </Badge>
                            </Field>
                          ) : (
                            <Field icon="contato" label="Contato">
                              {el.contactPerson}
                            </Field>
                          )}
                        </dl>
                      </div>

                      {auth && auth.user.role === "Guarda" ? (
                        <div className="mt-auto pt-3">
                          <Button
                            onClick={() => handleExit(el.id)}
                            colorScheme="danger"
                            width="100%"
                            size="md"
                            leftIcon={<Icon as={ICONS.saida} aria-hidden="true" />}
                          >
                            Saída
                          </Button>
                        </div>
                      ) : null}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <Text>Perfil não definido ainda</Text>
        )}
      </main>

      <footer className="px-4 py-3">
        <p className="italic text-gray-800">Desenvolvido pelo 3° Sgt Ramos</p>
      </footer>
    </div>
  );
};

export default Dashboard;
