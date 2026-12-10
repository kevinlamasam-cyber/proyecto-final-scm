
exports.up = (pgm) => {
    pgm.createTable('tasks', {
        id: {
            type: 'serial',
            primaryKey: true
        },
        title: {
            type: 'varchar(255)',
            notNull: true
        },
        completed: {
            type: 'boolean',
            notNull: true,
            default: false
        },
        created_at: {
            type: 'timestamp with time zone',
            notNull: true,
            default: pgm.func('current_timestamp')
        }
    });
};

exports.down = (pgm) => {
    pgm.dropTable('tasks');
};
