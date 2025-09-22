const { sequelize } = require("./src/config/sequelize");
const { User, Role, Permission, Analysis, Report } = require("./src/models");

async function testConnection() {
  try {
    console.log("🔍 Testing database connection...");

    // Test connection
    await sequelize.authenticate();
    console.log("✅ Database connected successfully");

    // Test models
    console.log("🔍 Testing models...");

    // Test User model
    const userCount = await User.count();
    console.log(`✅ User model: ${userCount} users found`);

    // Test Role model
    const roleCount = await Role.count();
    console.log(`✅ Role model: ${roleCount} roles found`);

    // Test Permission model
    const permissionCount = await Permission.count();
    console.log(`✅ Permission model: ${permissionCount} permissions found`);

    // Test Analysis model
    const analysisCount = await Analysis.count();
    console.log(`✅ Analysis model: ${analysisCount} analyses found`);

    // Test Report model
    const reportCount = await Report.count();
    console.log(`✅ Report model: ${reportCount} reports found`);

    // Test associations
    console.log("🔍 Testing associations...");

    const adminUser = await User.findOne({
      where: { username: "admin" },
      include: [
        {
          model: Role,
          as: "roles",
          through: { attributes: [] },
          include: [
            {
              model: Permission,
              as: "permissions",
              through: { attributes: [] },
            },
          ],
        },
      ],
    });

    if (adminUser) {
      console.log(`✅ Admin user found with ${adminUser.roles.length} roles`);
      adminUser.roles.forEach((role) => {
        console.log(
          `  - Role: ${role.role_name} (${role.permissions.length} permissions)`
        );
      });
    } else {
      console.log("❌ Admin user not found");
    }

    console.log("✅ All tests passed!");
  } catch (error) {
    console.error("❌ Test failed:", error);
  } finally {
    await sequelize.close();
  }
}

testConnection();
