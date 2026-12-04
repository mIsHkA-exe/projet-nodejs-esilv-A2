export default function sendError(error, res) {
    if (error.name === "SequelizeValidationError" || error.name === "SequelizeUniqueConstraintError") {
        const errors= {};
        for (const item of error.errors) {
            errors[item.path]= [...(errors[item.path] ?? []), item.message];
        }
        res.status(422).json(errors);
    } else if (error.name === "SequelizeForeignKeyConstraintError") {
        res.status(422).json({ingredient_id: ["Ingrédient inconnu"]});
    } else if (error.name === "SequelizeDatabaseError" && error.original?.code === "22003") {
        res.status(422).json({quantity: ["Quantité trop grande"]});
    } else {
        console.error(error);
        res.status(500).json({ message: "Erreur serveur" });
    }
}
