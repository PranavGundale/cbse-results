// Pre-calculate totals and best of 5 for all students to determine ranks
        const processedStudents = studentsData.map(student => {
            let totalMarks = 0;
            let subjectTotals = [];
            let failed = false;

            student.subjects.forEach(subject => {
                const total = subject.th + subject.ia;
                totalMarks += total;
                subjectTotals.push(total);

                let passingThresholdTH;
                let passingThresholdTotal;

                if (subject.code === "402") {
                    passingThresholdTH = 50 * 0.33;
                    passingThresholdTotal = 100 * 0.33;
                } else {
                    passingThresholdTH = 80 * 0.33;
                    passingThresholdTotal = 100 * 0.33;
                }

                if (subject.th < passingThresholdTH || total < passingThresholdTotal) {
                    failed = true;
                }
            });

            subjectTotals.sort((a, b) => b - a);
            let bestFiveMarks = 0;
            for (let i = 0; i < Math.min(5, subjectTotals.length); i++) {
                bestFiveMarks += subjectTotals[i];
            }

            return {
                ...student,
                totalMarks,
                bestFiveMarks,
                hasFailed: failed
            };
        });

        // Function to assign ranks considering ties
        function assignRanks(studentsArray, scoreKey) {
            // Create a copy to sort without modifying the original processedStudents for other rank calculations
            const tempStudents = [...studentsArray];
            tempStudents.sort((a, b) => b[scoreKey] - a[scoreKey]);

            let currentRank = 1;
            for (let i = 0; i < tempStudents.length; i++) {
                if (i > 0 && tempStudents[i][scoreKey] < tempStudents[i-1][scoreKey]) {
                    currentRank = i + 1;
                }
                // Assign rank back to the original processedStudents object
                const originalStudent = processedStudents.find(s => s.rollNo === tempStudents[i].rollNo);
                if (originalStudent) {
                    originalStudent[`${scoreKey}Rank`] = currentRank;
                }
            }
        }

        // Assign ranks for both totalMarks and bestFiveMarks on load
        assignRanks(processedStudents, 'totalMarks');
        assignRanks(processedStudents, 'bestFiveMarks');


        function searchResult() {
            const searchInput = document.getElementById('searchInput').value.trim().toUpperCase();
            const resultCard = document.getElementById('resultCard');
            const studentInfoDiv = document.getElementById('studentInfo');
            const marksTableBody = document.getElementById('marksTableBody');
            const errorMessageDiv = document.getElementById('errorMessage');
            const totalMarksSpan = document.getElementById('totalMarks');
            const bestMarksSpan = document.getElementById('bestMarks');
            const percentageSpan = document.getElementById('percentage');
            const overallGradeSpan = document.getElementById('overallGrade');
            const overallTotalRankSpan = document.getElementById('overallTotalRank');
            const bestFiveRankSpan = document.getElementById('bestFiveRank');
            const seeAnotherResultBtn = document.getElementById('seeAnotherResultBtn');
            const searchSection = document.getElementById('searchSection');


            // Hide previous results and error messages
            resultCard.style.display = 'none';
            errorMessageDiv.style.display = 'none';
            seeAnotherResultBtn.style.display = 'none';
            searchSection.style.display = 'flex'; // Ensure search section is visible initially

            studentInfoDiv.innerHTML = '';
            marksTableBody.innerHTML = '';
            totalMarksSpan.textContent = '-';
            bestMarksSpan.textContent = '-';
            percentageSpan.textContent = '-';
            overallGradeSpan.textContent = '-';
            overallTotalRankSpan.textContent = '-';
            bestFiveRankSpan.textContent = '-';


            const student = processedStudents.find(s =>
                s.rollNo.toUpperCase() === searchInput || s.name.toUpperCase().includes(searchInput)
            );

            if (student) {
                // Hide search section and show result card
                searchSection.style.display = 'none';
                resultCard.style.display = 'block';
                seeAnotherResultBtn.style.display = 'block';


                // Display student information
                studentInfoDiv.innerHTML = `
                    <div class="info-item"><div class="info-label">Roll Number:</div><div class="info-value">${student.rollNo}</div></div>
                    <div class="info-item"><div class="info-label">Name:</div><div class="info-value">${student.name}</div></div>
                    <div class="info-item"><div class="info-label">Mother's Name:</div><div class="info-value">${student.motherName}</div></div>
                    <div class="info-item"><div class="info-label">Father's Name:</div><div class="info-value">${student.fatherName}</div></div>
                    <div class="info-item"><div class="info-label">Date of Birth:</div><div class="info-value">${student.dob}</div></div>
                    <div class="info-item"><div class="info-label">School Name:</div><div class="info-value">${student.schoolName}</div></div>
                `;

                // Populate marks table
                student.subjects.forEach(subject => {
                    const total = subject.th + subject.ia;
                    const row = marksTableBody.insertRow();
                    row.innerHTML = `
                        <td class="subject-code">${subject.code}</td>
                        <td>${subject.name}</td>
                        <td class="marks-th">${subject.th}</td>
                        <td class="marks-ia">${subject.ia}</td>
                        <td>${total}</td>
                        <td class="grade">${getGrade(total)}</td>
                    `;
                });

                // Display summary
                totalMarksSpan.textContent = student.totalMarks;
                bestMarksSpan.textContent = student.bestFiveMarks;
                const percentage = ((student.bestFiveMarks / 500) * 100).toFixed(2); // Best of 5 is out of 500
                percentageSpan.textContent = `${percentage}%`;
                overallGradeSpan.textContent = getOverallGrade(percentage);

                // Display ranks
                overallTotalRankSpan.textContent = student.totalMarksRank;
                bestFiveRankSpan.textContent = student.bestFiveMarksRank;

                // Display error/pass message
                if (student.hasFailed) {
                    errorMessageDiv.textContent = `Result Status: FAIL. Student has failed in one or more subjects.`;
                    errorMessageDiv.style.display = 'block';
                    errorMessageDiv.style.backgroundColor = '#f8d7da';
                    errorMessageDiv.style.color = '#721c24';
                } else {
                    errorMessageDiv.textContent = "Result Status: PASS";
                    errorMessageDiv.style.display = 'block';
                    errorMessageDiv.style.backgroundColor = '#d4edda';
                    errorMessageDiv.style.color = '#155724';
                }

            } else {
                errorMessageDiv.textContent = 'Student not found. Please check the name or roll number.';
                errorMessageDiv.style.display = 'block';
                resultCard.style.display = 'none';
                searchSection.style.display = 'flex';
                seeAnotherResultBtn.style.display = 'none';
            }
        }

        function getGrade(marks) {
            if (marks >= 91) return 'A1';
            if (marks >= 81) return 'A2';
            if (marks >= 71) return 'B1';
            if (marks >= 61) return 'B2';
            if (marks >= 51) return 'C1';
            if (marks >= 41) return 'C2';
            if (marks >= 33) return 'D';
            return 'E';
        }

        function getOverallGrade(percentage) {
            if (percentage >= 91) return 'A1';
            if (percentage >= 81) return 'A2';
            if (percentage >= 71) return 'B1';
            if (percentage >= 61) return 'B2';
            if (percentage >= 51) return 'C1';
            if (percentage >= 41) return 'C2';
            if (percentage >= 33) return 'D';
            return 'E';
        }

        function resetPage() {
            document.getElementById('searchInput').value = '';
            document.getElementById('resultCard').style.display = 'none';
            document.getElementById('errorMessage').style.display = 'none';
            document.getElementById('seeAnotherResultBtn').style.display = 'none';
            document.getElementById('searchSection').style.display = 'flex';
            document.getElementById('searchInput').focus();
        }

        document.getElementById('searchInput').addEventListener('keypress', function(event) {
            if (event.key === 'Enter') {
                searchResult();
            }
        });