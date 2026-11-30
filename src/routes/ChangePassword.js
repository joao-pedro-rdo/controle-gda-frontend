import {
  Box,
  Button,
  Flex,
  FormLabel,
  Input,
  Text,
  useToast,
} from "@chakra-ui/react";
import { useForm } from "react-hook-form";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import client from "../services/client";
import { ICONS } from "../components/icons";

const ChangePassword = () => {
  const { register, handleSubmit } = useForm();
  const auth = useAuth();
  const toast = useToast();

  const onSubmit = async (data) => {
    if (data.newPassword !== data.newPasswordAgain)
      return toast({
        title: "Erro",
        description: "Senhas não são iguais",
        status: "error",
        duration: 5000,
        isClosable: true,
      });

    const req = {
      login: auth.user.login,
      oldPass: data.oldPassword,
      newPass: data.newPassword,
    };

    try {
      const response = await client.patch(`/updPass/${auth.user.id}`, req);
      if (response.data.error) {
        return toast({
          title: "Erro",
          description: "Senha antiga não confere",
          status: "error",
          duration: 5000,
          isClosable: true,
        });
      } else {
        return toast({
          title: "Ok",
          description: "Senha alterada com sucesso",
          status: "success",
          duration: 5000,
          isClosable: true,
        });
      }
    } catch (error) {
      return toast({
        title: "Erro",
        description:
          error.response?.data?.message ||
          error.response?.data?.error ||
          "Erro ao alterar senha",
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    }
  };

  return (
    <>
      <Navbar />
      <Flex justifyContent={"center"}>
        <Flex
          justifyContent={"center"}
          mt={"4rem"}
          p={8}
          border="1px solid"
          borderColor="cardBorder"
          borderRadius="card"
        >
          <form onSubmit={handleSubmit(onSubmit)}>
            <Flex flexDir={"column"} gap={10}>
              <Text fontSize={28} margin="auto" fontWeight={700}>
                Mudança de Senha
              </Text>
              <Box>
                <FormLabel htmlFor="oldPassword" display="flex" alignItems="center" gap={2}>
                  <ICONS.senha aria-hidden="true" />
                  Senha antiga:
                </FormLabel>
                <Input id="oldPassword" type="password" {...register("oldPassword")} />
              </Box>
              <Box>
                <FormLabel htmlFor="newPassword" display="flex" alignItems="center" gap={2}>
                  <ICONS.senha aria-hidden="true" />
                  Nova Senha:
                </FormLabel>
                <Input id="newPassword" type="password" {...register("newPassword")} />
              </Box>
              <Box>
                <FormLabel htmlFor="newPasswordAgain" display="flex" alignItems="center" gap={2}>
                  <ICONS.senha aria-hidden="true" />
                  Repita a nova senha:
                </FormLabel>
                <Input id="newPasswordAgain" type="password" {...register("newPasswordAgain")} />
              </Box>
              <Button type="submit" colorScheme="brand" leftIcon={<ICONS.salvar aria-hidden="true" />}>
                Alterar Senha
              </Button>
            </Flex>
          </form>
        </Flex>
      </Flex>
    </>
  );
};

export default ChangePassword;
