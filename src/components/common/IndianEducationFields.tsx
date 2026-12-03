import React from 'react';
import {
  DIPLOMA_DURATIONS,
  DIPLOMA_SPECIALIZATIONS,
  GRADING_FORMATS,
  INDIAN_EDUCATION_LEVELS,
  INDIAN_SCHOOL_BOARDS,
  INTEGRATED_PROGRAMMES,
  INTEGRATED_YEARS,
  INTERMEDIATE_STREAMS,
  INTERMEDIATE_YEARS,
  PG_DEGREES,
  PG_YEARS,
  PHD_YEARS,
  PROFESSIONAL_QUALIFICATIONS,
  PROFESSIONAL_STAGES,
  SCHOOL_CLASSES,
  SCHOOL_STREAMS,
  UG_DEGREES,
  getBranchSuggestionsForDegree,
  getDiplomaYears,
  getUgYearsForDegree,
} from '../../data/indianEducation';
import type { GradingFormat, IndianEducationLevel, StudentProfile } from '../../types/domain';

interface IndianEducationFieldsProps {
  profile: StudentProfile;
  onChange: (next: StudentProfile) => void;
  compact?: boolean;
}

const GRAD_YEARS = Array.from({ length: 10 }, (_, i) => String(2025 + i));

export const IndianEducationFields: React.FC<IndianEducationFieldsProps> = ({
  profile,
  onChange,
  compact = false,
}) => {
  const level = profile.educationLevel as IndianEducationLevel;

  const handleLevelChange = (nextLevel: IndianEducationLevel) => {
    let academicYear = '1st Year';
    let degreeOrStream = '';
    let branchOrStream = '';
    let boardOrUniversity = profile.boardOrUniversity;
    let diplomaDurationYears = profile.diplomaDurationYears ?? 3;

    if (nextLevel === 'School Education') {
      academicYear = 'Class 10';
      degreeOrStream = '';
      boardOrUniversity = INDIAN_SCHOOL_BOARDS.includes(boardOrUniversity)
        ? boardOrUniversity
        : 'CBSE';
    } else if (nextLevel === 'Intermediate Education') {
      academicYear = 'Intermediate 1st Year';
      degreeOrStream = 'MPC';
      boardOrUniversity = 'Telangana State Board (SSC / Intermediate)';
    } else if (nextLevel === 'Diploma Education') {
      diplomaDurationYears = 3;
      academicYear = 'Diploma 1st Year';
      degreeOrStream = 'Diploma';
      branchOrStream = 'Computer Science Engineering';
      boardOrUniversity = '';
    } else if (nextLevel === "Undergraduate / Bachelor's Degree") {
      degreeOrStream = 'B.Tech';
      academicYear = '2nd Year';
      branchOrStream = 'Computer Science and Engineering';
      boardOrUniversity = '';
    } else if (nextLevel === "Postgraduate / Master's Degree") {
      degreeOrStream = 'M.Tech';
      academicYear = '1st Year';
      branchOrStream = 'Computer Science and Engineering';
      boardOrUniversity = '';
    } else if (nextLevel === 'Integrated Degree Programme') {
      degreeOrStream = INTEGRATED_PROGRAMMES[0];
      academicYear = '1st Year';
      branchOrStream = 'Computer Science and Engineering';
      boardOrUniversity = '';
    } else if (nextLevel === 'PhD / Doctoral Studies') {
      degreeOrStream = 'PhD';
      academicYear = PHD_YEARS[0];
      branchOrStream = '';
      boardOrUniversity = '';
    } else {
      degreeOrStream = PROFESSIONAL_QUALIFICATIONS[0];
      academicYear = PROFESSIONAL_STAGES[0];
      branchOrStream = '';
      boardOrUniversity = '';
    }

    onChange({
      ...profile,
      educationLevel: nextLevel,
      academicYear,
      degreeOrStream,
      branchOrStream,
      boardOrUniversity,
      diplomaDurationYears,
      preferredNextStream: '',
    });
  };

  const inputCls =
    'mt-1.5 w-full rounded-xl border border-slate-700/80 bg-slate-950/70 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-violet-400 focus:outline-none';
  const labelCls = 'block text-xs font-semibold uppercase tracking-wider text-slate-300';

  const isClass11Or12 =
    level === 'School Education' &&
    (profile.academicYear === 'Class 11' || profile.academicYear === 'Class 12');
  const isClass8To10 =
    level === 'School Education' &&
    ['Class 8', 'Class 9', 'Class 10'].includes(profile.academicYear);

  const ugYears = getUgYearsForDegree(profile.degreeOrStream || 'B.Tech');
  const branchSuggestions = getBranchSuggestionsForDegree(profile.degreeOrStream || '');
  const diplomaYears = getDiplomaYears(profile.diplomaDurationYears ?? 3);

  return (
    <div className={compact ? 'space-y-4' : 'space-y-5'}>
      {/* 1. Education Level */}
      <div>
        <label className={labelCls}>What is your current education level?</label>
        <select
          aria-label="Current education level"
          value={profile.educationLevel}
          onChange={(e) => handleLevelChange(e.target.value as IndianEducationLevel)}
          className={inputCls}
        >
          {INDIAN_EDUCATION_LEVELS.map((lvl) => (
            <option key={lvl} value={lvl}>
              {lvl}
            </option>
          ))}
        </select>
      </div>

      {/* SCHOOL EDUCATION PATHWAY */}
      {level === 'School Education' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Which class are you studying in?</label>
              <select
                aria-label="School class"
                value={SCHOOL_CLASSES.includes(profile.academicYear) ? profile.academicYear : 'Class 10'}
                onChange={(e) => {
                  const nextClass = e.target.value;
                  const needsStream = nextClass === 'Class 11' || nextClass === 'Class 12';
                  onChange({
                    ...profile,
                    academicYear: nextClass,
                    degreeOrStream: needsStream ? profile.degreeOrStream || SCHOOL_STREAMS[0] : '',
                  });
                }}
                className={inputCls}
              >
                {SCHOOL_CLASSES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelCls}>Which school board are you associated with?</label>
              <select
                aria-label="School board"
                value={
                  INDIAN_SCHOOL_BOARDS.includes(profile.boardOrUniversity)
                    ? profile.boardOrUniversity
                    : profile.boardOrUniversity
                      ? 'Other'
                      : 'CBSE'
                }
                onChange={(e) =>
                  onChange({
                    ...profile,
                    boardOrUniversity: e.target.value === 'Other' ? '' : e.target.value,
                  })
                }
                className={inputCls}
              >
                {INDIAN_SCHOOL_BOARDS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {!INDIAN_SCHOOL_BOARDS.includes(profile.boardOrUniversity) && (
            <div>
              <label className={labelCls}>Specify School Board / School Name</label>
              <input
                type="text"
                value={profile.boardOrUniversity}
                onChange={(e) => onChange({ ...profile, boardOrUniversity: e.target.value })}
                placeholder="e.g., NIOS, IB, or your State Board"
                className={inputCls}
              />
            </div>
          )}

          {isClass11Or12 && (
            <div>
              <label className={labelCls}>Which stream are you pursuing?</label>
              <select
                aria-label="Class 11 or 12 stream"
                value={profile.degreeOrStream || SCHOOL_STREAMS[0]}
                onChange={(e) =>
                  onChange({
                    ...profile,
                    degreeOrStream: e.target.value,
                    branchOrStream: e.target.value,
                  })
                }
                className={inputCls}
              >
                {SCHOOL_STREAMS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          )}

          {isClass8To10 && (
            <div>
              <label className={labelCls}>
                Preferred Stream for Class 11 / Intermediate (Optional)
              </label>
              <select
                aria-label="Preferred stream for Class 11"
                value={profile.preferredNextStream || ''}
                onChange={(e) => onChange({ ...profile, preferredNextStream: e.target.value })}
                className={inputCls}
              >
                <option value="">Undecided / Exploring Options</option>
                {SCHOOL_STREAMS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      )}

      {/* INTERMEDIATE EDUCATION PATHWAY */}
      {level === 'Intermediate Education' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Which Intermediate year are you in?</label>
              <select
                aria-label="Intermediate year"
                value={
                  INTERMEDIATE_YEARS.includes(profile.academicYear)
                    ? profile.academicYear
                    : INTERMEDIATE_YEARS[0]
                }
                onChange={(e) => onChange({ ...profile, academicYear: e.target.value })}
                className={inputCls}
              >
                {INTERMEDIATE_YEARS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelCls}>Which Intermediate stream are you pursuing?</label>
              <select
                aria-label="Intermediate stream"
                value={
                  INTERMEDIATE_STREAMS.includes(profile.degreeOrStream)
                    ? profile.degreeOrStream
                    : INTERMEDIATE_STREAMS[0]
                }
                onChange={(e) =>
                  onChange({
                    ...profile,
                    degreeOrStream: e.target.value,
                    branchOrStream: e.target.value,
                  })
                }
                className={inputCls}
              >
                {INTERMEDIATE_STREAMS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className={labelCls}>Intermediate Board or Junior College</label>
            <input
              type="text"
              value={profile.boardOrUniversity}
              onChange={(e) => onChange({ ...profile, boardOrUniversity: e.target.value })}
              placeholder="e.g., Telangana State Board (BIEAP / TSBIE), Junior College Name"
              className={inputCls}
            />
          </div>
        </div>
      )}

      {/* DIPLOMA EDUCATION PATHWAY */}
      {level === 'Diploma Education' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Diploma Programme Duration</label>
              <select
                aria-label="Diploma duration"
                value={profile.diplomaDurationYears ?? 3}
                onChange={(e) => {
                  const dur = Number(e.target.value);
                  const validYears = getDiplomaYears(dur);
                  onChange({
                    ...profile,
                    diplomaDurationYears: dur,
                    academicYear: validYears.includes(profile.academicYear)
                      ? profile.academicYear
                      : validYears[0],
                  });
                }}
                className={inputCls}
              >
                {DIPLOMA_DURATIONS.map((d) => (
                  <option key={d} value={d}>
                    {d} Years
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelCls}>Current Diploma Year</label>
              <select
                aria-label="Diploma year"
                value={
                  diplomaYears.includes(profile.academicYear)
                    ? profile.academicYear
                    : diplomaYears[0]
                }
                onChange={(e) => onChange({ ...profile, academicYear: e.target.value })}
                className={inputCls}
              >
                {diplomaYears.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Diploma Specialization / Branch</label>
              <select
                aria-label="Diploma specialization"
                value={
                  DIPLOMA_SPECIALIZATIONS.includes(profile.branchOrStream)
                    ? profile.branchOrStream
                    : 'Other'
                }
                onChange={(e) =>
                  onChange({
                    ...profile,
                    degreeOrStream: 'Diploma',
                    branchOrStream: e.target.value === 'Other' ? '' : e.target.value,
                  })
                }
                className={inputCls}
              >
                {DIPLOMA_SPECIALIZATIONS.map((sp) => (
                  <option key={sp} value={sp}>
                    {sp}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelCls}>State Technical Board / Polytechnic</label>
              <input
                type="text"
                value={profile.boardOrUniversity}
                onChange={(e) => onChange({ ...profile, boardOrUniversity: e.target.value })}
                placeholder="e.g., SBTET Telangana, MSBTE, DTE Karnataka"
                className={inputCls}
              />
            </div>
          </div>

          {!DIPLOMA_SPECIALIZATIONS.includes(profile.branchOrStream) && (
            <div>
              <label className={labelCls}>Specify Diploma Specialization</label>
              <input
                type="text"
                value={profile.branchOrStream}
                onChange={(e) => onChange({ ...profile, branchOrStream: e.target.value })}
                placeholder="e.g., Automobile Engineering, Mechatronics"
                className={inputCls}
              />
            </div>
          )}
        </div>
      )}

      {/* UNDERGRADUATE / BACHELOR'S DEGREE PATHWAY */}
      {level === "Undergraduate / Bachelor's Degree" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Which degree are you pursuing?</label>
              <select
                aria-label="Undergraduate degree"
                value={UG_DEGREES.includes(profile.degreeOrStream) ? profile.degreeOrStream : 'Other'}
                onChange={(e) => {
                  const deg = e.target.value;
                  const nextYears = getUgYearsForDegree(deg);
                  const suggestions = getBranchSuggestionsForDegree(deg);
                  onChange({
                    ...profile,
                    degreeOrStream: deg === 'Other' ? '' : deg,
                    academicYear: nextYears.includes(profile.academicYear)
                      ? profile.academicYear
                      : nextYears[0],
                    branchOrStream: suggestions[0] || profile.branchOrStream,
                  });
                }}
                className={inputCls}
              >
                {UG_DEGREES.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelCls}>Current Academic Year</label>
              <select
                aria-label="Undergraduate academic year"
                value={ugYears.includes(profile.academicYear) ? profile.academicYear : ugYears[0]}
                onChange={(e) => onChange({ ...profile, academicYear: e.target.value })}
                className={inputCls}
              >
                {ugYears.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {!UG_DEGREES.includes(profile.degreeOrStream) && (
            <div>
              <label className={labelCls}>Specify Bachelor&apos;s Degree</label>
              <input
                type="text"
                value={profile.degreeOrStream}
                onChange={(e) => onChange({ ...profile, degreeOrStream: e.target.value })}
                placeholder="e.g., B.Arch, B.Plan, B.Voc"
                className={inputCls}
              />
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Branch / Specialization</label>
              <input
                type="text"
                list="np-branch-suggestions"
                value={profile.branchOrStream}
                onChange={(e) => onChange({ ...profile, branchOrStream: e.target.value })}
                placeholder="e.g., Computer Science and Engineering"
                className={inputCls}
              />
              <datalist id="np-branch-suggestions">
                {branchSuggestions.map((b) => (
                  <option key={b} value={b} />
                ))}
              </datalist>
            </div>

            <div>
              <label className={labelCls}>University / College</label>
              <input
                type="text"
                value={profile.boardOrUniversity}
                onChange={(e) => onChange({ ...profile, boardOrUniversity: e.target.value })}
                placeholder="e.g., JNTU Hyderabad, Anna University, VTU, DU"
                className={inputCls}
              />
            </div>
          </div>
        </div>
      )}

      {/* POSTGRADUATE / MASTER'S DEGREE PATHWAY */}
      {level === "Postgraduate / Master's Degree" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Which Postgraduate degree are you pursuing?</label>
              <select
                aria-label="Postgraduate degree"
                value={PG_DEGREES.includes(profile.degreeOrStream) ? profile.degreeOrStream : 'Other'}
                onChange={(e) => {
                  const deg = e.target.value;
                  const suggestions = getBranchSuggestionsForDegree(deg);
                  onChange({
                    ...profile,
                    degreeOrStream: deg === 'Other' ? '' : deg,
                    academicYear: PG_YEARS.includes(profile.academicYear)
                      ? profile.academicYear
                      : PG_YEARS[0],
                    branchOrStream: suggestions[0] || '',
                  });
                }}
                className={inputCls}
              >
                {PG_DEGREES.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelCls}>Current Academic Year</label>
              <select
                aria-label="Postgraduate year"
                value={PG_YEARS.includes(profile.academicYear) ? profile.academicYear : PG_YEARS[0]}
                onChange={(e) => onChange({ ...profile, academicYear: e.target.value })}
                className={inputCls}
              >
                {PG_YEARS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Specialization / Concentration</label>
              <input
                type="text"
                list="np-pg-branch-suggestions"
                value={profile.branchOrStream}
                onChange={(e) => onChange({ ...profile, branchOrStream: e.target.value })}
                placeholder="e.g., AI & Systems, Finance, Computer Applications"
                className={inputCls}
              />
              <datalist id="np-pg-branch-suggestions">
                {branchSuggestions.map((b) => (
                  <option key={b} value={b} />
                ))}
              </datalist>
            </div>

            <div>
              <label className={labelCls}>University / Institute</label>
              <input
                type="text"
                value={profile.boardOrUniversity}
                onChange={(e) => onChange({ ...profile, boardOrUniversity: e.target.value })}
                placeholder="e.g., IIT / NIT / IIM / State University"
                className={inputCls}
              />
            </div>
          </div>
        </div>
      )}

      {/* INTEGRATED / PHD / OTHER PROFESSIONAL PATHWAYS */}
      {(level === 'Integrated Degree Programme' ||
        level === 'PhD / Doctoral Studies' ||
        level === 'Other Professional Qualification') && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>
                {level === 'Integrated Degree Programme'
                  ? 'Integrated Programme'
                  : level === 'PhD / Doctoral Studies'
                    ? 'Doctoral Field'
                    : 'Qualification'}
              </label>
              {level === 'Integrated Degree Programme' ? (
                <select
                  aria-label="Integrated programme"
                  value={profile.degreeOrStream || INTEGRATED_PROGRAMMES[0]}
                  onChange={(e) => onChange({ ...profile, degreeOrStream: e.target.value })}
                  className={inputCls}
                >
                  {INTEGRATED_PROGRAMMES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              ) : level === 'Other Professional Qualification' ? (
                <select
                  aria-label="Professional qualification"
                  value={profile.degreeOrStream || PROFESSIONAL_QUALIFICATIONS[0]}
                  onChange={(e) => onChange({ ...profile, degreeOrStream: e.target.value })}
                  className={inputCls}
                >
                  {PROFESSIONAL_QUALIFICATIONS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={profile.degreeOrStream || 'PhD'}
                  onChange={(e) => onChange({ ...profile, degreeOrStream: e.target.value })}
                  placeholder="e.g., PhD in Computer Science"
                  className={inputCls}
                />
              )}
            </div>

            <div>
              <label className={labelCls}>Current Year / Stage</label>
              <select
                aria-label="Academic year or stage"
                value={profile.academicYear}
                onChange={(e) => onChange({ ...profile, academicYear: e.target.value })}
                className={inputCls}
              >
                {(level === 'Integrated Degree Programme'
                  ? INTEGRATED_YEARS
                  : level === 'PhD / Doctoral Studies'
                    ? PHD_YEARS
                    : PROFESSIONAL_STAGES
                ).map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Specialization / Department</label>
              <input
                type="text"
                value={profile.branchOrStream}
                onChange={(e) => onChange({ ...profile, branchOrStream: e.target.value })}
                placeholder="e.g., Artificial Intelligence, Taxation, Corporate Law"
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>University / Institute / Body</label>
              <input
                type="text"
                value={profile.boardOrUniversity}
                onChange={(e) => onChange({ ...profile, boardOrUniversity: e.target.value })}
                placeholder="e.g., IISc, ICAI, NIT, Central University"
                className={inputCls}
              />
            </div>
          </div>
        </div>
      )}

      {/* Expected Graduation / Completion Year + Indian Academic Performance */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label className={labelCls}>Expected Completion Year</label>
          <select
            aria-label="Expected graduation or completion year"
            value={profile.expectedGraduationYear}
            onChange={(e) => onChange({ ...profile, expectedGraduationYear: e.target.value })}
            className={inputCls}
          >
            <option value="">Select year</option>
            {GRAD_YEARS.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelCls}>Academic Performance Format</label>
          <select
            aria-label="Grading format"
            value={profile.gradingFormat}
            onChange={(e) =>
              onChange({
                ...profile,
                gradingFormat: e.target.value as GradingFormat,
                academicScore: e.target.value === 'Not specified' ? '' : profile.academicScore,
              })
            }
            className={inputCls}
          >
            {GRADING_FORMATS.map((fmt) => (
              <option key={fmt} value={fmt}>
                {fmt}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelCls}>
            {profile.gradingFormat === 'Percentage'
              ? 'Percentage (%)'
              : profile.gradingFormat === 'CGPA (10-point scale)'
                ? 'CGPA (out of 10)'
                : profile.gradingFormat === 'GPA'
                  ? 'GPA'
                  : 'Score (Optional)'}
          </label>
          <input
            type="text"
            disabled={profile.gradingFormat === 'Not specified'}
            value={profile.academicScore}
            onChange={(e) => onChange({ ...profile, academicScore: e.target.value })}
            placeholder={
              profile.gradingFormat === 'Percentage'
                ? 'e.g., 88.5%'
                : profile.gradingFormat === 'CGPA (10-point scale)'
                  ? 'e.g., 8.2'
                  : profile.gradingFormat === 'GPA'
                    ? 'e.g., 3.7'
                    : 'Not specified'
            }
            className={`${inputCls} disabled:opacity-45`}
          />
        </div>
      </div>
    </div>
  );
};
