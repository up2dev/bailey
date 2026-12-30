import { RouterView } from "vue-router"

import { permission } from "../starter/permission.js"
import { user } from "../user/user.js"
import { role } from "../starter/role.js"
import { tools } from "../starter/tools.js"
import { styleguide } from "../starter/styleguide.js"

export const administration = (t) => {
  return [
    {
      path: `${t("administration.router.path")}`,
      name: "administration",
      component: RouterView,
      meta: {
        title: `${t("administration.router.title")}`,
      },
      children: [].concat(
        styleguide(),
        user(t),
        tools(t),
        role(t),
        permission(t),
      ),
    },
  ]
}
