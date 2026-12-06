import { Link } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import ActionButton from "../components/ActionButton";

export default function Home() {
    const { user }= useAuth();

    return <div className="carte">
        <h1>Recettes et listes de courses</h1>
        <p>
            Organisez vos recettes, partagez-les avec vos proches et générez vos listes de courses en quelques clics.
        </p>
        {user ? (
            <p>
                <ActionButton component={Link} to="/recipes" content="Voir les recettes" />{" "}
                <ActionButton component={Link} to="/lists" variant="secondaire" content="Mes listes de courses" />
            </p>
        ) : (
            <p>
                <ActionButton component={Link} to="/login" content="Se connecter" />{" "}
                <ActionButton component={Link} to="/register" variant="secondaire" content="Créer un compte" />
            </p>
        )}
    </div>;
}