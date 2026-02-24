// ============================================================
// SEED.JS — Demo data seeding
// ============================================================
const { get, run, generateId } = require('./db');

function seedIfEmpty() {
    const count = get('SELECT COUNT(*) as c FROM institutions');
    if (count?.c > 0) {
        console.log('✅ DB already seeded');
        return;
    }
    console.log('🌱 Seeding demo data...');

    run('INSERT INTO institutions (id,name,code,address,phone,email,status) VALUES (?,?,?,?,?,?,?)',
        ['inst_1', 'Visvesvaraya Institute of Technology', 'VIT', 'Bangalore, Karnataka', '9876543210', 'admin@vit.ac.in', 'active']);

    run('INSERT INTO campuses (id,institution_id,name,code,address,status) VALUES (?,?,?,?,?,?)',
        ['campus_1', 'inst_1', 'Main Campus', 'MAIN', 'Bangalore, Karnataka', 'active']);

    run('INSERT INTO departments (id,campus_id,name,code,hod_name,status) VALUES (?,?,?,?,?,?)',
        ['dept_1', 'campus_1', 'Computer Science & Engineering', 'CSE', 'Dr. Ramesh Kumar', 'active']);
    run('INSERT INTO departments (id,campus_id,name,code,hod_name,status) VALUES (?,?,?,?,?,?)',
        ['dept_2', 'campus_1', 'Electronics & Communication', 'ECE', 'Dr. Priya Sharma', 'active']);

    run('INSERT INTO programs (id,department_id,name,code,course_type,entry_type,duration,status) VALUES (?,?,?,?,?,?,?,?)',
        ['prog_1', 'dept_1', 'B.E. Computer Science', 'BE-CSE', 'UG', 'Regular', 4, 'active']);
    run('INSERT INTO programs (id,department_id,name,code,course_type,entry_type,duration,status) VALUES (?,?,?,?,?,?,?,?)',
        ['prog_2', 'dept_2', 'B.E. Electronics & Communication', 'BE-ECE', 'UG', 'Regular', 4, 'active']);

    run('INSERT INTO academic_years (id,label,start_year,end_year,status) VALUES (?,?,?,?,?)',
        ['ay_2026', '2026-27', 2026, 2027, 'active']);

    // CSE seat matrix
    run('INSERT INTO seat_matrix (id,program_id,academic_year_id,intake,supernumerary) VALUES (?,?,?,?,?)',
        ['sm_1', 'prog_1', 'ay_2026', 120, 5]);
    [['KCET', 60], ['COMEDK', 30], ['Management', 30]].forEach(([name, seats]) =>
        run('INSERT INTO seat_quotas (id,seat_matrix_id,name,seats) VALUES (?,?,?,?)', [generateId('sq'), 'sm_1', name, seats]));

    // ECE seat matrix
    run('INSERT INTO seat_matrix (id,program_id,academic_year_id,intake,supernumerary) VALUES (?,?,?,?,?)',
        ['sm_2', 'prog_2', 'ay_2026', 60, 2]);
    [['KCET', 30], ['COMEDK', 15], ['Management', 15]].forEach(([name, seats]) =>
        run('INSERT INTO seat_quotas (id,seat_matrix_id,name,seats) VALUES (?,?,?,?)', [generateId('sq'), 'sm_2', name, seats]));

    // Sample applicants
    const applicants = [
        ['app_1', 'Arjun', 'Mehta', 'arjun@example.com', '9900001111', 'Male', '2005-06-15', 'GEN', 'prog_1', 'ay_2026', 'KCET', '1250', 'pending', null, 'pending'],
        ['app_2', 'Sneha', 'Patil', 'sneha@example.com', '9900002222', 'Female', '2005-03-22', 'OBC', 'prog_1', 'ay_2026', 'KCET', '2150', 'pending', null, 'pending'],
        ['app_3', 'Rohan', 'Verma', 'rohan@example.com', '9900003333', 'Male', '2005-11-10', 'SC', 'prog_2', 'ay_2026', 'COMEDK', '3500', 'pending', null, 'pending'],
        ['app_4', 'Kavya', 'Nair', 'kavya@example.com', '9900004444', 'Female', '2006-01-08', 'GEN', 'prog_1', 'ay_2026', 'Management', '', 'allocated', new Date().toISOString(), 'pending'],
    ];
    applicants.forEach(a => run(
        'INSERT INTO applicants (id,first_name,last_name,email,phone,gender,dob,category,program_id,academic_year_id,quota_type,rank_score,allocation_status,allocated_at,fee_status) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
        a));

    // Sample documents
    run('INSERT INTO documents (id,applicant_id,name,type,status) VALUES (?,?,?,?,?)', [generateId('doc'), 'app_1', '10th Marksheet', 'academic', 'verified']);
    run('INSERT INTO documents (id,applicant_id,name,type,status) VALUES (?,?,?,?,?)', [generateId('doc'), 'app_1', 'KCET Rank Card', 'entrance', 'pending']);
    run('INSERT INTO documents (id,applicant_id,name,type,status) VALUES (?,?,?,?,?)', [generateId('doc'), 'app_2', '12th Marksheet', 'academic', 'submitted']);

    console.log('✅ Seed complete!');
}

module.exports = { seedIfEmpty };
