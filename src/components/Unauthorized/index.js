import Navbar from "../Navbar";
import { ICONS } from "../icons";

const Unauthorized = () => {
  return (
    <>
      <Navbar />
      <div className="px-4 mt-4">
        <div
          role="alert"
          className="w-full max-w-xl mx-auto bg-white border-2 border-danger-500 rounded-lg shadow p-5 flex items-center gap-3"
        >
          <ICONS.bloqueado aria-hidden="true" className="h-8 w-8 flex-shrink-0 text-danger-500" />
          <p className="text-lg md:text-xl font-bold text-danger-700">
            Você não possui autorização para estar nessa página!
          </p>
        </div>
      </div>
    </>
  );
};

export default Unauthorized;
