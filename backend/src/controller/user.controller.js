import { userService } from "../services/user.service.js";

class UserController {
  async listItems(req, res, next) {
    try {
      const result = await userService.listItem(req.body);
      res.status(201).json({
        message: "items listed waiting for approval",
      });
      return result;
    } catch (error) {
      next(error);
    }
  }
}

export const userController = new UserController();
