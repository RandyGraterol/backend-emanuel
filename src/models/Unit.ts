import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database';
import { UnitAttributes, UnitCreationAttributes } from '../types/models';

/**
 * Modelo Unit - Representa una unidad dentro de un curso
 */
class Unit extends Model<UnitAttributes, UnitCreationAttributes> implements UnitAttributes {
  public id!: string;
  public titulo!: string;
  public orden!: number;
  public course_id!: string;
  
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Unit.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    titulo: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: {
          msg: 'Title cannot be empty',
        },
      },
    },
    orden: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
      validate: {
        min: {
          args: [1],
          msg: 'Order must be at least 1',
        },
      },
    },
    course_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'courses',
        key: 'id',
      },
    },
  },
  {
    sequelize,
    tableName: 'units',
    modelName: 'Unit',
    timestamps: true,
    indexes: [
      {
        fields: ['course_id', 'orden'],
      },
    ],
  }
);

export default Unit;
