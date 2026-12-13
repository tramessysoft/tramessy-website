import { Outlet } from "react-router-dom";
import Navbar from "../../shared/Navbar/Navbar";
import Footer from "../../shared/Footer/Footer";
import WhatsAppButton from "../../components/helpingComp/WhatsappButton";
import { CustomerAuthProvider } from "../../shared/CustomerAuthContext";
import BotpressChat from "../../components/AiChat/BotpressChat";

const Main = () => {
  return (
    <CustomerAuthProvider>
      <main>
        <Navbar/>
        <Outlet></Outlet>
        {/* whatsapp button */}
        <WhatsAppButton/>
        {/* Tramessy AI chat (Botpress). Shows only when the Botpress env values are set. */}
        <BotpressChat/>
        <Footer/>
      </main>
    </CustomerAuthProvider>
  );
};

export default Main;
