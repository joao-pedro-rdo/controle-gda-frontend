import { Badge, Box, Button, Input, Select, Text, useMediaQuery } from "@chakra-ui/react";
import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Unauthorized from "../components/Unauthorized";
import { useAuth } from "../context/AuthContext";
import client from "../services/client";
import PageHeader from "../components/PageHeader";
import { ICONS } from "../components/icons";

const Users = () => {
  const auth = useAuth();
  const [data, setData] = useState();
  const [deleted, setDeleted] = useState(null);
  const [reload, setReload] = useState(false);
  const [isMd] = useMediaQuery("(min-width: 800px)");

  useEffect(() => {
    const request = async () => {
      const response = await client.get("/users");
      if (response?.data) {
        setData(response.data);
      }
    };
    request();
  }, [deleted, reload]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const login = event.target.newLogin.value;
    const password = event.target.newPassword.value;
    const role = event.target.role.value;

    const newUser = { login, password, role };
    try {
      await client.post("/signup", newUser);
      setReload(!reload);
    } catch (error) {
    }
  };

  const handleDelete = async (id) => {
    try {
      await client.delete(`/deleteUser/${id}`);
      setReload(!reload);
    } catch (error) {
    }
  };

  if (auth.user.role !== "S2") {
    return <Unauthorized />;
  }

  return (
    <section className="flex flex-col gap-4">
      <Navbar />
      <PageHeader icon="usuarios" title="Usuários" subtitle="Cadastre e remova usuários do sistema" />

      <article className={`${isMd ? "w-[70%]  max-w-4xl" : "w-[80%]"} flex h-auto self-center rounded-xl justify-center border-2 shadow-md`}>
        <Box w="100%" p={3}>
          <div className="bg-brand-100 text-brand-800 font-semibold px-4 py-2 rounded-md mb-4">
            Cadastrar Usuário
          </div>
          <form onSubmit={handleSubmit} className="w-[100%]">
            <Box 
              className={`${isMd ? "flex gap-4" : "flex flex-col gap-4"}`}
            >
              <label htmlFor="login">
                Login: <Input className="w-[90%] mb-4" type="text" id="login" name="newLogin" />
              </label>
              <label htmlFor="password">
                Senha: <Input className="w-[90%] mb-4" type="password" id="password" name="newPassword" />
              </label>
              <label htmlFor="role">
                Permissões:{" "}
                <Select id="role" name="role">
                  <option value="S2">S2</option>
                  <option value="Guarda">Guarda</option>
                  <option value="SFPC">SFPC</option>
                  <option value="Scmt">Sub-Comandante</option>
                </Select>
              </label>

              <Button colorScheme="brand" type="submit" className="self-center" minH={{ base: "44px", md: "40px" }} leftIcon={<ICONS.novo aria-hidden="true" />}>
                Cadastrar
              </Button>
            </Box>
          </form>
        </Box>
      </article>

      <article className={`${isMd ? "w-[70%]  max-w-4xl" : "w-[80%]"} flex flex-col h-auto self-center rounded-xl justify-center border-2  shadow-md`}>
        {data &&
          data.map((user) => {
            return (
              <article className={`flex w-[100%] p-2 ${isMd ? "flex-row" : "flex-col rounded-lg border-2 "}`} key={user.id}>
                <Text className="flex w-full p-2 gap-2" textAlign="center">
                  <strong>Usuário: </strong>
                  <p>{user.login}</p>
                </Text>
                <Text className="flex w-full p-2 gap-2" textAlign="center">
                  <strong>Permissão: </strong>
                  <p>{user.role}</p>
                </Text>
                {auth.user.login !== user.login ? (
                  <Button
                    minW="80px"
                    minH={{ base: "44px", md: "40px" }}
                    onClick={() => handleDelete(user.id)}
                    colorScheme="danger"
                    leftIcon={<ICONS.excluir aria-hidden="true" />}
                  >
                    Excluir
                  </Button>
                ) : (
                  <Box minW={20}></Box>
                )}
              </article>
            );
          })}
      </article>
    </section>
  );
};

export default Users;
