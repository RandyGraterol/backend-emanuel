import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database';
import { UserAttributes, UserCreationAttributes } from '../types/models';
import bcrypt from 'bcrypt';

const SALT_ROUNDS = 10;

/**
 * Modelo User - Representa un usuario del sistema
 */
class User extends Model<UserAttributes, UserCreationAttributes> implements UserAttributes {
  public id!: string;
  public email!: string;
  public password!: string;
  public name!: string;
  public role!: 'admin' | 'profesor' | 'estudiante';
  
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  /**
   * Compara una contraseña en texto plano con el hash almacenado
   * @param password Contraseña en texto plano
   * @returns true si la contraseña coincide
   */
  public async comparePassword(password: string): Promise<boolean> {
    return bcrypt.compare(password, this.password);
  }

  /**
   * Retorna el usuario sin el campo password
   */
  public toSafeObject(): Omit<UserAttributes, 'password'> {
    const { password, ...userWithoutPassword } = this.toJSON();
    return userWithoutPassword;
  }
}

User.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        isEmail: {
          msg: 'Must be a valid email address',
        },
      },
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        len: {
          args: [6, 255],
          msg: 'Password must be at least 6 characters long',
        },
      },
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: {
          msg: 'Name cannot be empty',
        },
      },
    },
    role: {
      type: DataTypes.ENUM('admin', 'profesor', 'estudiante'),
      allowNull: false,
      defaultValue: 'estudiante',
    },
  },
  {
    sequelize,
    tableName: 'users',
    modelName: 'User',
    timestamps: true,
    hooks: {
      /**
       * Hook beforeCreate: Hashea la contraseña antes de crear el usuario
       */
      beforeCreate: async (user: User) => {
        if (user.password) {
          user.password = await bcrypt.hash(user.password, SALT_ROUNDS);
        }
      },
      /**
       * Hook beforeUpdate: Hashea la contraseña si fue modificada
       */
      beforeUpdate: async (user: User) => {
        if (user.changed('password')) {
          user.password = await bcrypt.hash(user.password, SALT_ROUNDS);
        }
      },
    },
    indexes: [
      {
        unique: true,
        fields: ['email'],
      },
    ],
  }
);

export default User;
