import { RuleTester } from "eslint";
import { dirname, resolve } from "path";
import { fileURLToPath } from "url";
import plugin from "../src/index.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const ruleTester = new RuleTester({
  parser: resolve(
    __dirname,
    "../node_modules/@babel/eslint-parser/lib/index.cjs"
  ),
  parserOptions: {
    ecmaVersion: 2022,
    sourceType: "module",
    requireConfigFile: false,
    babelOptions: {
      plugins: [
        [
          "@babel/plugin-proposal-decorators",
          {
            version: "2023-05",
          },
        ],
      ],
    },
  },
});

const rule = plugin.rules["enforce-leading-slash"];

ruleTester.run("enforce-leading-slash", rule, {
  valid: [
    // Valid cases: routes with leading slash
    {
      code: `
        class UsersController {
          @Get('/users')
          getUsers() {}
        }
      `,
    },
    {
      code: `
        class UsersController {
          @Post('/api/data')
          createData() {}
        }
      `,
    },
    {
      code: `
        class UsersController {
          @Put('/users/:id')
          updateUser() {}
        }
      `,
    },
    {
      code: `
        class UsersController {
          @Patch('/users/:id')
          patchUser() {}
        }
      `,
    },
    {
      code: `
        class UsersController {
          @Delete('/users/:id')
          deleteUser() {}
        }
      `,
    },
    {
      code: `
        class UsersController {
          @Options('/users')
          optionsUsers() {}
        }
      `,
    },
    {
      code: `
        class UsersController {
          @Head('/users')
          headUsers() {}
        }
      `,
    },
    {
      code: `
        class UsersController {
          @All('/users')
          allUsers() {}
        }
      `,
    },
    // Decorators without arguments (default route '/')
    {
      code: `
        class UsersController {
          @Get()
          getDefault() {}
        }
      `,
    },
    {
      code: `
        class UsersController {
          @Post()
          postDefault() {}
        }
      `,
    },
    // Empty routes or just '/'
    {
      code: `
        class UsersController {
          @Get('')
          getEmpty() {}
        }
      `,
    },
    {
      code: `
        class UsersController {
          @Get('/')
          getRoot() {}
        }
      `,
    },
    // Valid template literals with slash
    {
      code: `
        class UsersController {
          @Get(\`/users\`)
          getUsers() {}
        }
      `,
    },
    {
      code: `
        class UsersController {
          @Post(\`/api/data\`)
          createData() {}
        }
      `,
    },
    // Decorators that are not HTTP decorators (should be ignored)
    {
      code: `
        class UsersController {
          @Controller('/users')
          controller() {}
        }
      `,
    },
    {
      code: `
        class UsersService {
          @Injectable()
          service() {}
        }
      `,
    },
    // Routes with complex expressions (should be ignored)
    {
      code: `
        class UsersController {
          @Get(route)
          getUsers() {}
        }
      `,
    },
    {
      code: `
        class UsersController {
          @Get('/' + path)
          getUsers() {}
        }
      `,
    },
    // Template literals with expressions (should be ignored)
    {
      code: `
        class UsersController {
          @Get(\`/\${path}\`)
          getUsers() {}
        }
      `,
    },
    {
      code: `
        class UsersController {
          @Get(\`/\${basePath}/users\`)
          getUsers() {}
        }
      `,
    },
    // Multiple decorators on the same method
    {
      code: `
        class UsersController {
          @UseGuards(AuthGuard)
          @Get('/users')
          getUsers() {}
        }
      `,
    },
    {
      code: `
        class UsersController {
          @Controller('/api')
          @Get('/users')
          getUsers() {}
        }
      `,
    },
    // Complete class with multiple methods
    {
      code: `
        class UsersController {
          @Get('/users')
          getUsers() {}
          
          @Post('/users')
          createUser() {}
          
          @Put('/users/:id')
          updateUser() {}
          
          @Delete('/users/:id')
          deleteUser() {}
        }
      `,
    },
  ],

  invalid: [
    // Routes without leading slash - Literal strings
    {
      code: `
        class UsersController {
          @Get('users')
          getUsers() {}
        }
      `,
      errors: [
        {
          messageId: "missingLeadingSlash",
          data: {
            routePath: "users",
            decoratorName: "Get",
            examplePath: "/users",
          },
        },
      ],
      output: `
        class UsersController {
          @Get('/users')
          getUsers() {}
        }
      `,
    },
    {
      code: `
        class UsersController {
          @Post('api/data')
          createData() {}
        }
      `,
      errors: [
        {
          messageId: "missingLeadingSlash",
          data: {
            routePath: "api/data",
            decoratorName: "Post",
            examplePath: "/api/data",
          },
        },
      ],
      output: `
        class UsersController {
          @Post('/api/data')
          createData() {}
        }
      `,
    },
    {
      code: `
        class UsersController {
          @Put('users/:id')
          updateUser() {}
        }
      `,
      errors: [
        {
          messageId: "missingLeadingSlash",
          data: {
            routePath: "users/:id",
            decoratorName: "Put",
            examplePath: "/users/:id",
          },
        },
      ],
      output: `
        class UsersController {
          @Put('/users/:id')
          updateUser() {}
        }
      `,
    },
    {
      code: `
        class UsersController {
          @Patch('users/:id')
          patchUser() {}
        }
      `,
      errors: [
        {
          messageId: "missingLeadingSlash",
          data: {
            routePath: "users/:id",
            decoratorName: "Patch",
            examplePath: "/users/:id",
          },
        },
      ],
      output: `
        class UsersController {
          @Patch('/users/:id')
          patchUser() {}
        }
      `,
    },
    {
      code: `
        class UsersController {
          @Delete('users/:id')
          deleteUser() {}
        }
      `,
      errors: [
        {
          messageId: "missingLeadingSlash",
          data: {
            routePath: "users/:id",
            decoratorName: "Delete",
            examplePath: "/users/:id",
          },
        },
      ],
      output: `
        class UsersController {
          @Delete('/users/:id')
          deleteUser() {}
        }
      `,
    },
    {
      code: `
        class UsersController {
          @Options('users')
          optionsUsers() {}
        }
      `,
      errors: [
        {
          messageId: "missingLeadingSlash",
          data: {
            routePath: "users",
            decoratorName: "Options",
            examplePath: "/users",
          },
        },
      ],
      output: `
        class UsersController {
          @Options('/users')
          optionsUsers() {}
        }
      `,
    },
    {
      code: `
        class UsersController {
          @Head('users')
          headUsers() {}
        }
      `,
      errors: [
        {
          messageId: "missingLeadingSlash",
          data: {
            routePath: "users",
            decoratorName: "Head",
            examplePath: "/users",
          },
        },
      ],
      output: `
        class UsersController {
          @Head('/users')
          headUsers() {}
        }
      `,
    },
    {
      code: `
        class UsersController {
          @All('users')
          allUsers() {}
        }
      `,
      errors: [
        {
          messageId: "missingLeadingSlash",
          data: {
            routePath: "users",
            decoratorName: "All",
            examplePath: "/users",
          },
        },
      ],
      output: `
        class UsersController {
          @All('/users')
          allUsers() {}
        }
      `,
    },
    // Template literals without slash
    {
      code: `
        class UsersController {
          @Get(\`users\`)
          getUsers() {}
        }
      `,
      errors: [
        {
          messageId: "missingLeadingSlash",
          data: {
            routePath: "users",
            decoratorName: "Get",
            examplePath: "/users",
          },
        },
      ],
      output: `
        class UsersController {
          @Get(\`/users\`)
          getUsers() {}
        }
      `,
    },
    {
      code: `
        class UsersController {
          @Post(\`api/data\`)
          createData() {}
        }
      `,
      errors: [
        {
          messageId: "missingLeadingSlash",
          data: {
            routePath: "api/data",
            decoratorName: "Post",
            examplePath: "/api/data",
          },
        },
      ],
      output: `
        class UsersController {
          @Post(\`/api/data\`)
          createData() {}
        }
      `,
    },
    // Multiple errors in the same class
    {
      code: `
        class UsersController {
          @Get('users')
          getUsers() {}
          
          @Post('users')
          createUser() {}
        }
      `,
      errors: [
        {
          messageId: "missingLeadingSlash",
          data: {
            routePath: "users",
            decoratorName: "Get",
            examplePath: "/users",
          },
        },
        {
          messageId: "missingLeadingSlash",
          data: {
            routePath: "users",
            decoratorName: "Post",
            examplePath: "/users",
          },
        },
      ],
      output: `
        class UsersController {
          @Get('/users')
          getUsers() {}
          
          @Post('/users')
          createUser() {}
        }
      `,
    },
    // Multiple decorators, one valid and one invalid
    {
      code: `
        class UsersController {
          @UseGuards(AuthGuard)
          @Get('users')
          getUsers() {}
        }
      `,
      errors: [
        {
          messageId: "missingLeadingSlash",
          data: {
            routePath: "users",
            decoratorName: "Get",
            examplePath: "/users",
          },
        },
      ],
      output: `
        class UsersController {
          @UseGuards(AuthGuard)
          @Get('/users')
          getUsers() {}
        }
      `,
    },
  ],
});

console.log("✅ All tests passed successfully");
