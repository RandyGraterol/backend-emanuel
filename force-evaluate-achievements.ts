import { initializeDatabase, closeDatabase } from './src/config/database';
import { User, ExerciseAttempt, Exercise } from './src/models';
import { achievementService } from './src/services/achievement.service';

/**
 * Force evaluate achievements for all students
 * This script will check all students and award any achievements they should have earned
 */
async function forceEvaluateAchievements() {
  try {
    console.log('\n🏆 Force Evaluating Achievements for All Students\n');
    console.log('='.repeat(60));

    // Initialize database
    await initializeDatabase();

    // Get all students
    const students = await User.findAll({
      where: { role: 'estudiante' },
    });

    if (students.length === 0) {
      console.log('\n   ℹ️  No students found in database');
      await closeDatabase();
      return;
    }

    console.log(`\n   Found ${students.length} student(s)\n`);

    // Evaluate achievements for each student
    for (const student of students) {
      console.log(`\n📊 Evaluating achievements for: ${student.name} (${student.email})`);

      // Get student's exercise attempts
      const attempts = await ExerciseAttempt.findAll({
        where: { user_id: student.id },
        include: [
          {
            model: Exercise,
            as: 'exercise',
            attributes: ['difficulty_new'],
          },
        ],
      });

      console.log(`   - Total attempts: ${attempts.length}`);
      const correctAttempts = attempts.filter((a: any) => a.es_correcto).length;
      console.log(`   - Correct attempts: ${correctAttempts}`);

      if (attempts.length === 0) {
        console.log('   ⚠️  No attempts found - skipping');
        continue;
      }

      // Evaluate achievements
      try {
        const newAchievements = await achievementService.evaluateAchievements(
          student.id,
          {
            exerciseId: 'force-eval',
            isCorrect: true,
            timeSpentSeconds: 0,
          }
        );

        if (newAchievements.length > 0) {
          console.log(`   ✅ Awarded ${newAchievements.length} new achievement(s):`);
          newAchievements.forEach((achievement) => {
            console.log(`      - ${achievement.name}`);
          });
        } else {
          console.log('   ℹ️  No new achievements to award');
        }

        // Get total achievements for this student
        const totalAchievements = await achievementService.getStudentAchievements(
          student.id
        );
        console.log(`   📈 Total achievements: ${totalAchievements.length}`);
      } catch (error) {
        console.error(`   ❌ Error evaluating achievements:`, error);
      }
    }

    console.log('\n' + '='.repeat(60));
    console.log('\n✅ Achievement evaluation complete!\n');

    await closeDatabase();
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error:', error);
    process.exit(1);
  }
}

// Run the script
forceEvaluateAchievements();
