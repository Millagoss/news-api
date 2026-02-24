import { Router } from "express";
import { requireRole } from "../../middlewares/auth.js";
import { validate } from "../../middlewares/validate.js";
import {
  createArticleHandler,
  deleteArticleHandler,
  myArticlesHandler,
  publicArticleDetailHandler,
  publicArticlesHandler,
  updateArticleHandler
} from "./article.controller.js";
import {
  articleCreateSchema,
  articleUpdateSchema,
  idParamSchema,
  myArticlesQuerySchema,
  publicFeedQuerySchema
} from "./article.schema.js";

export const articleRouter = Router();

articleRouter.get("/me", requireRole("author"), validate(myArticlesQuerySchema, "query"), myArticlesHandler);
articleRouter.get("/", validate(publicFeedQuerySchema, "query"), publicArticlesHandler);
articleRouter.get("/:id", validate(idParamSchema, "params"), publicArticleDetailHandler);

articleRouter.post("/", requireRole("author"), validate(articleCreateSchema), createArticleHandler);
articleRouter.put(
  "/:id",
  requireRole("author"),
  validate(idParamSchema, "params"),
  validate(articleUpdateSchema),
  updateArticleHandler
);
articleRouter.delete("/:id", requireRole("author"), validate(idParamSchema, "params"), deleteArticleHandler);
